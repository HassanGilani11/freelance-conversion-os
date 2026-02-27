import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session
import logging

from app.api import deps
from app.models.user import User
from app.schemas.billing import CheckoutSessionRequest, CheckoutSessionResponse
from app.services.billing import BillingService

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/create-checkout-session", response_model=CheckoutSessionResponse)
def create_checkout_session(
    request: CheckoutSessionRequest,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Create a Stripe Checkout Session for subscription billing.
    Requires an authenticated user.
    """
    billing_service = BillingService(db)
    
    try:
        url = billing_service.create_checkout_session(current_user, request)
        return CheckoutSessionResponse(checkout_url=url)
    except Exception as e:
        logger.error(f"Error creating checkout session: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(deps.get_db)):
    """
    Stripe Webhook endpoint to receive events asynchronously.
    Does NOT use authentication because Stripe calls this directly.
    """
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    if not sig_header:
        raise HTTPException(status_code=400, detail="Missing signature header")
        
    billing_service = BillingService(db)
    
    try:
        billing_service.handle_webhook(payload, sig_header)
        return {"status": "success"}
    except ValueError as e:
        logger.error(f"Webhook signature or payload invalid: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/status")
def get_billing_status(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Get the current billing/subscription status for the user"""
    billing_service = BillingService(db)
    return billing_service.get_billing_status(current_user)

@router.get("/history")
def get_billing_history(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """Get the payment history (last 10 invoices) for the user"""
    billing_service = BillingService(db)
    return billing_service.get_billing_history(current_user)
