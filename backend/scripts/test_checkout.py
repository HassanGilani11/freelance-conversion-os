from app.services.billing import BillingService
from app.core.database import SessionLocal
from app.models.user import User
from app.schemas.billing import CheckoutSessionRequest
import os

def test_checkout_session():
    db = SessionLocal()
    try:
        # Get the first active user
        user = db.query(User).filter(User.is_active == True).first()
        if not user:
            print("No active user found in DB")
            return
            
        print(f"Testing for user: {user.email} (ID: {user.id})")
        
        billing_service = BillingService(db)
        request = CheckoutSessionRequest(
            price_id="price_1T5KWaDZZVLlAIt6VpdQP8Nw",
            success_url="http://localhost:3000/dashboard?success=true",
            cancel_url="http://localhost:3000/dashboard?canceled=true"
        )
        
        print("Creating checkout session...")
        url = billing_service.create_checkout_session(user, request)
        print(f"SUCCESS! URL: {url}")
        
    except Exception as e:
        print("\n--- ERROR ---")
        from fastapi import HTTPException
        if isinstance(e, HTTPException):
            print(f"HTTPException Status: {e.status_code}")
            print(f"HTTPException Detail: {e.detail}")
        else:
            print(f"Error type: {type(e)}")
            print(f"Error message: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_checkout_session()
