import stripe
import os
from dotenv import load_dotenv

# Path to .env file (one level up from scripts/ or current dir depending on where you run it)
load_dotenv("../.env")

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

def list_stripe_resources():
    print(f"Using API Key: {stripe.api_key[:8]}...")
    try:
        products = stripe.Product.list(limit=10)
        print("\nProducts:")
        for p in products.data:
            print(f"- {p.name} ({p.id})")
            
        prices = stripe.Price.list(limit=10)
        print("\nPrices:")
        for p in prices.data:
            amount = p.unit_amount / 100.0 if p.unit_amount else 0
            print(f"- {p.id}: {amount} {p.currency} (Product: {p.product})")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    list_stripe_resources()
