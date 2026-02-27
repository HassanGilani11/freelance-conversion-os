import stripe
from sqlalchemy.orm import Session
from fastapi import HTTPException
from datetime import datetime, timezone
import time
import traceback

from app.core.config import settings
from app.models.user import User
from app.models.subscription import Subscription
from app.schemas.billing import CheckoutSessionRequest
import logging

logger = logging.getLogger(__name__)

stripe.api_key = settings.STRIPE_SECRET_KEY

class BillingService:
    def __init__(self, db: Session):
        self.db = db
        
    def _get_or_create_customer(self, user: User) -> str:
        """Get existing Stripe customer ID or create a new one"""
        sub = self.db.query(Subscription).filter(Subscription.user_id == user.id).first()
        
        if sub and sub.stripe_customer_id:
            return sub.stripe_customer_id
            
        # Create new customer
        customer = stripe.Customer.create(
            email=user.email,
            metadata={"user_id": user.id}
        )
        
        if not sub:
            sub = Subscription(user_id=user.id, stripe_customer_id=customer.id)
            self.db.add(sub)
        else:
            sub.stripe_customer_id = customer.id
            
        self.db.commit()
        return customer.id

    def create_checkout_session(self, user: User, request: CheckoutSessionRequest) -> str:
        """Create a Stripe checkout session and return the URL"""
        if not settings.STRIPE_SECRET_KEY:
            raise HTTPException(status_code=500, detail="Stripe is not configured")
            
        customer_id = self._get_or_create_customer(user)
        
        try:
            checkout_session = stripe.checkout.Session.create(
                customer=customer_id,
                payment_method_types=['card'],
                line_items=[
                    {
                        'price': request.price_id,
                        'quantity': 1,
                    },
                ],
                mode='subscription',
                success_url=str(request.success_url),
                cancel_url=str(request.cancel_url),
                client_reference_id=str(user.id)
            )
            return checkout_session.url
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
            
    def handle_webhook(self, payload: bytes, sig_header: str) -> None:
        """Process incoming webhook events from Stripe"""
        if not settings.STRIPE_WEBHOOK_SECRET:
            raise ValueError("Stripe webhook secret is not configured")
            
        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
            )
        except ValueError as e:
            # Invalid payload
            raise ValueError(f"Invalid payload: {str(e)}")
        except stripe.error.SignatureVerificationError as e:
            # Invalid signature
            raise ValueError(f"Invalid signature: {str(e)}")

        # Handle the checkout.session.completed event
        if event['type'] == 'checkout.session.completed':
            session = event['data']['object']
            self._handle_checkout_completed(session)
            
        # Handle the invoice.payment_succeeded event
        elif event['type'] == 'invoice.payment_succeeded':
            invoice = event['data']['object']
            self._handle_payment_succeeded(invoice)
            
        # Handle the invoice.payment_failed event
        elif event['type'] == 'invoice.payment_failed':
            invoice = event['data']['object']
            self._handle_payment_failed(invoice)
            
        # Handle subscription deletion/cancellation
        elif event['type'] == 'customer.subscription.deleted':
            subscription = event['data']['object']
            self._handle_subscription_deleted(subscription)

    def _handle_checkout_completed(self, session: dict) -> None:
        customer_id = session.get('customer')
        subscription_id = session.get('subscription')
        
        if not customer_id or not subscription_id:
            return
            
        # Get subscription details from Stripe
        stripe_sub = stripe.Subscription.retrieve(subscription_id)
        # Assuming the first item represents the plan
        price_id = stripe_sub['items']['data'][0]['price']['id'] if stripe_sub['items']['data'] else None
        period_end = datetime.fromtimestamp(stripe_sub.current_period_end, tz=timezone.utc)
        
        sub = self.db.query(Subscription).filter(Subscription.stripe_customer_id == customer_id).first()
        if sub:
            sub.stripe_subscription_id = subscription_id
            sub.status = "active"
            sub.plan_id = "pro" if price_id else "unknown" # Simplify plan detection
            sub.current_period_end = period_end
            self.db.commit()
            print(f"Checkout completed for customer {customer_id}, subscription {subscription_id}")

    def _handle_payment_succeeded(self, invoice: dict) -> None:
        subscription_id = invoice.get('subscription')
        if not subscription_id:
            return
            
        # Fetch the subscription from Stripe to get the period end
        stripe_sub = stripe.Subscription.retrieve(subscription_id)
        period_end = datetime.fromtimestamp(stripe_sub.current_period_end, tz=timezone.utc)
        
        sub = self.db.query(Subscription).filter(Subscription.stripe_subscription_id == subscription_id).first()
        if sub:
            sub.status = 'active'
            sub.current_period_end = period_end
            self.db.commit()
            print(f"Payment succeeded for subscription {subscription_id}")
            
    def _handle_payment_failed(self, invoice: dict) -> None:
        subscription_id = invoice.get('subscription')
        if not subscription_id:
            return
            
        sub = self.db.query(Subscription).filter(Subscription.stripe_subscription_id == subscription_id).first()
        if sub:
            sub.status = 'past_due'
            self.db.commit()
            print(f"Payment failed for subscription {subscription_id}")
            
    def _handle_subscription_deleted(self, stripe_sub: dict) -> None:
        subscription_id = stripe_sub.get('id')
        if not subscription_id:
            return
            
        sub = self.db.query(Subscription).filter(Subscription.stripe_subscription_id == subscription_id).first()
        if sub:
            sub.status = 'canceled'
            sub.plan_id = None
            self.db.commit()
            print(f"Subscription deleted/canceled: {subscription_id}")

    def get_billing_status(self, user: User) -> dict:
        """Get current user's subscription status from DB, with proactive sync fallback"""
        sub = self.db.query(Subscription).filter(Subscription.user_id == user.id).first()
        
        # If no sub record or inactive, try to sync from Stripe once
        if not sub or sub.status != "active":
            try:
                logger.info(f"Triggering proactive sync for user {user.id}")
                self.sync_subscription_status(user)
                # Refresh from DB after sync
                sub = self.db.query(Subscription).filter(Subscription.user_id == user.id).first()
            except Exception as e:
                logger.error(f"Sync failed during get_status for user {user.id}: {str(e)}")
                logger.error(traceback.format_exc())

        if not sub:
            return {"has_active_subscription": False, "status": "none", "plan_id": None}
            
        return {
            "has_active_subscription": sub.status == "active",
            "status": sub.status,
            "plan_id": sub.plan_id,
            "current_period_end": sub.current_period_end.isoformat() if sub.current_period_end else None
        }

    def sync_subscription_status(self, user: User) -> None:
        """Fetch latest subscription info from Stripe and update DB"""
        sub = self.db.query(Subscription).filter(Subscription.user_id == user.id).first()
        if not sub or not sub.stripe_customer_id:
            logger.warning(f"No subscription record or customer ID for user {user.id}, skipping sync.")
            return

        logger.info(f"Syncing subscription for user {user.id} (Customer: {sub.stripe_customer_id})")
        
        # List subscriptions for this customer
        # We don't filter by status="active" here to see what Stripe actually has
        subscriptions = stripe.Subscription.list(
            customer=sub.stripe_customer_id,
            limit=5
        )
        
        logger.info(f"Stripe returned {len(subscriptions.data)} subscriptions for customer {sub.stripe_customer_id}")

        active_sub = None
        for s in subscriptions.data:
            if s.status in ["active", "trialing"]:
                active_sub = s
                break
        
        if active_sub:
            stripe_sub = active_sub
            # Bracket access is best for Stripe objects
            try:
                sub_id = stripe_sub.get('id')
                items = stripe_sub.get('items', {}).get('data', [])
                price_id = items[0].get('price', {}).get('id') if items else None
                current_period_end = stripe_sub.get('current_period_end')
                
                period_end = datetime.fromtimestamp(current_period_end, tz=timezone.utc) if current_period_end else None
                
                sub.stripe_subscription_id = sub_id
                sub.status = "active"
                sub.plan_id = "pro" if price_id else "unknown"
                sub.current_period_end = period_end
                self.db.commit()
                logger.info(f"Successfully synced: Status updated to active for {user.email}")
            except Exception as e:
                logger.error(f"Error parsing stripe subscription data: {str(e)}")
                raise e
        else:
            logger.info(f"No active or trialing subscriptions found in Stripe for customer {sub.stripe_customer_id}")

    def get_billing_history(self, user: User) -> list:
        """Fetch invoice history from Stripe for the user"""
        sub = self.db.query(Subscription).filter(Subscription.user_id == user.id).first()
        if not sub or not sub.stripe_customer_id:
            return []
            
        try:
            invoices = stripe.Invoice.list(
                customer=sub.stripe_customer_id,
                limit=10
            )
            
            history = []
            for inv in invoices.data:
                history.append({
                    "id": inv.id,
                    "amount": inv.amount_paid / 100.0,
                    "currency": inv.currency,
                    "status": inv.status,
                    "date": datetime.fromtimestamp(inv.created, tz=timezone.utc).isoformat(),
                    "pdf_url": inv.invoice_pdf
                })
            return history
        except Exception as e:
            print(f"Error fetching billing history: {str(e)}")
            return []
