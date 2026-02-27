from typing import Generator
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from pydantic import ValidationError

from app.core.config import settings
from app.core.database import get_db
from app.models.user import User
from app.schemas.token import TokenPayload

# OAuth2 defines a standard for the login endpoint URL
reusable_oauth2 = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)

def get_current_user(
    db: Session = Depends(get_db), token: str = Depends(reusable_oauth2)
) -> User:
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        token_data = TokenPayload(**payload)
        
        if payload.get("type") == "refresh":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Could not validate credentials, refresh token provided as access token",
            )
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Could not validate credentials",
        )
        
    user = db.query(User).filter(User.id == int(token_data.sub)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")
        
    return user

def get_active_subscription(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
) -> User:
    """
    Dependency that ensures the current user has an active Stripe subscription.
    Returns the user if they do, or raises HTTP_403_FORBIDDEN.
    """
    from app.models.subscription import Subscription
    from app.services.billing import BillingService
    
    sub = db.query(Subscription).filter(Subscription.user_id == current_user.id).first()
    
    # Proactive sync if inactive
    if not sub or sub.status != "active":
        try:
            billing_service = BillingService(db)
            billing_service.sync_subscription_status(current_user)
            # Refresh sub after potential update
            sub = db.query(Subscription).filter(Subscription.user_id == current_user.id).first()
        except Exception as e:
            print(f"Sync failed during get_active_subscription: {e}")

    if not sub or sub.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Active subscription required to access this resource"
        )
        
    return current_user
