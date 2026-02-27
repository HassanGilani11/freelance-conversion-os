from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import assessment, auth, users, billing, reports
from app.core.database import engine
from app.models.base import Base

# Import models so they are registered with Base
from app.models.assessment import Assessment, AssessmentAnswer
from app.models.user import User
from app.models.subscription import Subscription

# Create DB tables for MVP (in production, use Alembic)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Freelance Conversion OS API",
    description="Backend API for Freelance Conversion OS",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(assessment.router, prefix="/assessment", tags=["Assessment"])
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(billing.router, prefix="/billing", tags=["Billing"])
app.include_router(reports.router, prefix="/reports", tags=["Reports"])

@app.get("/")
def health_check():
    return {"status": "healthy", "service": "Freelance Conversion OS API"}
