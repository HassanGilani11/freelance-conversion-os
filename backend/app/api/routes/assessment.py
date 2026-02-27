from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.core.database import get_db
from app.schemas.assessment import AssessmentCreate, AssessmentResponse
from app.services.assessment import AssessmentService
from app.models.user import User
from app.models.assessment import Assessment
from app.api.deps import get_current_user, get_active_subscription

router = APIRouter()

@router.post("/public", response_model=AssessmentResponse)
def create_public_assessment(
    assessment_in: AssessmentCreate,
    db: Session = Depends(get_db)
):
    """
    Submit a public assessment with exactly 15 answers.
    Returns the total score, risk level, and top 3 improvement suggestions.
    """
    return AssessmentService.create_assessment(db=db, assessment_in=assessment_in, user_id=None)
@router.post("/", response_model=AssessmentResponse)
def create_user_assessment(
    assessment_in: AssessmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submit an assessment linked to the logged-in user.
    """
    return AssessmentService.create_assessment(db=db, assessment_in=assessment_in, user_id=current_user.id)

@router.get("/latest", response_model=AssessmentResponse)
def get_latest_assessment(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Fetch the latest assessment submitted by the current user.
    """
    latest = db.query(Assessment).filter(Assessment.user_id == current_user.id).order_by(desc(Assessment.created_at)).first()
    if not latest:
        raise HTTPException(status_code=404, detail="No assessment found for this user.")
    
    # Needs to parse JSON suggestions
    import json
    return AssessmentResponse(
        id=latest.id,
        total_score=latest.total_score,
        risk_level=latest.risk_level,
        suggestions=json.loads(latest.suggestions),
        created_at=latest.created_at.isoformat() if latest.created_at else None
    )

@router.get("/history", response_model=List[AssessmentResponse])
def get_assessment_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Fetch all assessments submitted by the current user.
    """
    history = db.query(Assessment).filter(Assessment.user_id == current_user.id).order_by(desc(Assessment.created_at)).all()
    
    import json
    return [
        AssessmentResponse(
            id=a.id,
            total_score=a.total_score,
            risk_level=a.risk_level,
            suggestions=json.loads(a.suggestions),
            created_at=a.created_at.isoformat() if a.created_at else None
        ) for a in history
    ]

@router.get("/{assessment_id}", response_model=AssessmentResponse)
def get_assessment(
    assessment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Fetch a specific assessment by ID.
    """
    assessment = db.query(Assessment).filter(Assessment.id == assessment_id, Assessment.user_id == current_user.id).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found.")
    
    import json
    return AssessmentResponse(
        id=assessment.id,
        total_score=assessment.total_score,
        risk_level=assessment.risk_level,
        suggestions=json.loads(assessment.suggestions),
        created_at=assessment.created_at.isoformat() if assessment.created_at else None
    )

@router.get("/{assessment_id}/report")
def get_assessment_report(
    assessment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_active_subscription)
):
    """
    Generate a full detailed report for PRO users.
    """
    # Verify ownership
    assessment = db.query(Assessment).filter(Assessment.id == assessment_id, Assessment.user_id == current_user.id).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found.")
        
    report = AssessmentService.generate_full_report(db, assessment_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report could not be generated.")
        
    return report
