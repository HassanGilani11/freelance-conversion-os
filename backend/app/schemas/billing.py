from pydantic import BaseModel, HttpUrl

class CheckoutSessionRequest(BaseModel):
    price_id: str
    success_url: HttpUrl
    cancel_url: HttpUrl

class CheckoutSessionResponse(BaseModel):
    checkout_url: str

class SubscriptionStatusResponse(BaseModel):
    has_active_subscription: bool
    status: str
    plan_id: str | None = None
    current_period_end: str | None = None
