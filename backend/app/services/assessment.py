import json
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from typing import List, Dict

from app.models.assessment import Assessment, AssessmentAnswer
from app.schemas.assessment import AssessmentCreate, AnswerCreate, AssessmentResponse

# Define basic weights and suggestion text for each question
QUESTION_METADATA = dict({
    i: {
        "weight": 1.0,
        "suggestion": f"Focus on improving area related to question {i} to boost conversions."
    } for i in range(1, 16)
})

# Custom weights / text for demonstration
QUESTION_METADATA[1] = {"weight": 1.5, "suggestion": "Enhance your profile headline to clearly state your value proposition."}
QUESTION_METADATA[2] = {"weight": 1.2, "suggestion": "Ensure your portfolio showcases your best, most relevant work."}
QUESTION_METADATA[3] = {"weight": 1.5, "suggestion": "Tailor your proposals to address the client's specific pain points."}
QUESTION_METADATA[4] = {"weight": 1.0, "suggestion": "Clarify your pricing structure to avoid confusing potential clients."}
QUESTION_METADATA[5] = {"weight": 1.3, "suggestion": "Niche down your services to target a specific, high-value audience."}

class AssessmentService:
    @staticmethod
    def calculate_score(answers: List[AnswerCreate]) -> float:
        total_weighted_score = 0.0
        total_weight = 0.0
        
        for ans in answers:
            meta = QUESTION_METADATA.get(ans.question_id, {"weight": 1.0})
            weight = meta["weight"]
            
            # Answer is 1-5, so percentage for this question is (value / 5) * 100
            score_percentage = (ans.answer_value / 5.0) * 100
            
            total_weighted_score += score_percentage * weight
            total_weight += weight
            
        if total_weight == 0:
            return 0.0
            
        return round(total_weighted_score / total_weight, 2)

    @staticmethod
    def determine_risk_level(score: float) -> str:
        if score < 50:
            return "High Risk"
        elif score < 80:
            return "Needs Improvement"
        else:
            return "Healthy"

    @staticmethod
    def generate_improvement_suggestions(answers: List[AnswerCreate]) -> List[str]:
        # Sort answers by their value ascending (lowest scores first)
        sorted_answers = sorted(answers, key=lambda x: x.answer_value)
        
        suggestions: List[str] = []
        for ans in sorted_answers[:3]:  # Take the top 3 weaknesses
            meta = QUESTION_METADATA.get(ans.question_id)
            if meta and meta.get("suggestion"):
                suggestions.append(meta["suggestion"])
            else:
                suggestions.append(f"Work on the skills associated with question {ans.question_id}.")
                
        return suggestions

    @classmethod
    def create_assessment(cls, db: Session, assessment_in: AssessmentCreate, user_id: int = None) -> AssessmentResponse:
        answers = assessment_in.answers
        
        # 1. Calc score
        score = cls.calculate_score(answers)
        
        # 2. Get risk level
        risk_level = cls.determine_risk_level(score)
        
        # 3. Get suggestions
        suggestions = cls.generate_improvement_suggestions(answers)
        
        # 4. Save to DB
        db_assessment = Assessment(
            user_id=user_id,
            total_score=score,
            risk_level=risk_level,
            suggestions=json.dumps(suggestions)
        )
        db.add(db_assessment)
        db.flush()  # To get the inserted ID
        
        db_answers = []
        for ans in answers:
            meta = QUESTION_METADATA.get(ans.question_id, {"weight": 1.0})
            db_answer = AssessmentAnswer(
                assessment_id=db_assessment.id,
                question_id=ans.question_id,
                answer_value=ans.answer_value,
                weight=meta["weight"]
            )
            db_answers.append(db_answer)
            
        db.add_all(db_answers)
        db.commit()
        db.refresh(db_assessment)
        
        return AssessmentResponse(
            id=db_assessment.id,
            total_score=score,
            risk_level=risk_level,
            suggestions=suggestions,
            created_at=db_assessment.created_at.isoformat() if db_assessment.created_at else None
        )

    @classmethod
    def generate_full_report(cls, db: Session, assessment_id: int) -> Dict:
        """
        Generate a comprehensive report for Pro subscribers.
        Includes detailed calculations and expanded advice.
        """
        assessment = db.query(Assessment).filter(Assessment.id == assessment_id).first()
        if not assessment:
            return None
            
        suggestions = json.loads(assessment.suggestions)
        
        # Build a more complex data structure
        report = {
            "assessment_id": assessment.id,
            "overall_score": assessment.total_score,
            "risk_assessment": {
                "level": assessment.risk_level,
                "summary": f"Your current business conversion health is categorized as {assessment.risk_level}."
            },
            "top_priorities": suggestions,
            "detailed_metrics": [],
            "generated_at": datetime.now(timezone.utc).isoformat()
        }
        
        # Add details from individual answers
        for ans in assessment.answers:
            meta = QUESTION_METADATA.get(ans.question_id, {})
            report["detailed_metrics"].append({
                "question_id": ans.question_id,
                "score": ans.answer_value,
                "weight": ans.weight,
                "advice": meta.get("suggestion", "Continue monitoring this area.")
            })
            
        return report
