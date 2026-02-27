from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api import deps
from app.models.user import User
from app.models.assessment import Assessment
from app.services.assessment import AssessmentService

router = APIRouter()

@router.get("/full/{assessment_id}")
def get_full_report(
    assessment_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_active_subscription)
):
    """
    Get a full assessment report.
    This route is heavily protected: It requires the user to be logged in AND have an
    active Stripe subscription verified in the database (via get_active_subscription).
    """
    report = AssessmentService.generate_full_report(db, assessment_id)
    
    if not report:
        raise HTTPException(status_code=404, detail="Assessment not found")
        
    return report
