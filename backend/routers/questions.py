"""
Question Bank & OCR Engine Router
"""

from typing import Optional
from fastapi import APIRouter, Header, HTTPException, Query, status
from backend.database import db
from backend.models import QuestionCreateRequest
from backend.services.access_store import access_store

router = APIRouter(prefix="/questions", tags=["Question Bank & OCR Engine"])


@router.get("", summary="Search and Filter Question Repository")
async def get_questions(
    subject: Optional[str] = Query(None, description="Subject name filter (e.g. Tamil, English, Physics)"),
    chapterId: Optional[int] = Query(None, description="Chapter numeric ID"),
    marks: Optional[int] = Query(None, description="Marks weightage (1, 2, 3, 5)"),
    difficulty: Optional[str] = Query(None, description="Difficulty (Easy, Medium, Hard)"),
    type: Optional[str] = Query(None, description="Question type (MCQ, Short Answer, Long Answer)"),
    search: Optional[str] = Query(None, description="Free text search in Tamil/English/Code"),
    authorization: Optional[str] = Header(None),
):
    """
    Supports searching by subject, marks, HOTS, book-back, Tamil/English keywords, and chapter.
    """
    caller = access_store.resolve_token(authorization)
    effective_subject = subject
    if caller and caller.get("role") != "admin":
        allowed = caller.get("allowedSubjects") or []
        if effective_subject:
            if effective_subject.lower() not in {s.lower() for s in allowed}:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Access denied for subject '{effective_subject}'",
                )
        elif allowed:
            effective_subject = allowed[0]

    questions = db.get_questions(
        chapter_id=chapterId,
        marks=marks,
        difficulty=difficulty,
        q_type=type,
        search=search,
        subject=effective_subject,
    )
    return {
        "totalFound": len(questions),
        "questions": questions
    }


@router.post("", summary="Add / Author New Question with Stepwise Rubric")
async def add_question(payload: QuestionCreateRequest):
    """
    Creates a teacher-authored or imported question with stepwise marking rubrics.
    """
    result = db.add_question(payload.model_dump(exclude_unset=True))
    db.add_audit_log(
        user="Teacher (T-TN-48291)",
        action=f"Created new question '{result['questionId']}' in Question Bank"
    )
    return result

