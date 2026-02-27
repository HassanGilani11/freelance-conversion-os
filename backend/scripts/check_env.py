from app.core.config import settings
import os

print(f"CWD: {os.getcwd()}")
print(f"DATABASE_URL present: {'Yes' if settings.DATABASE_URL else 'No'}")
print(f"STRIPE_SECRET_KEY present: {'Yes' if settings.STRIPE_SECRET_KEY else 'No'}")
if settings.STRIPE_SECRET_KEY:
    print(f"STRIPE_SECRET_KEY: {settings.STRIPE_SECRET_KEY[:10]}...")
else:
    print("STRIPE_SECRET_KEY IS MISSING!")

print(f"STRIPE_WEBHOOK_SECRET present: {'Yes' if settings.STRIPE_WEBHOOK_SECRET else 'No'}")
