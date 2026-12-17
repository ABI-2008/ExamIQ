"""
Question Bank & OCR Engine Router
"""

from typing import Optional
from fastapi import APIRouter, Header, Query
from backend.database import db
from backend.models import QuestionCreateRequest
from backend.routers.deps import require_caller, require_subject_access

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
    caller = require_caller(authorization)
    if subject:
        require_subject_access(caller, subject)
        questions = db.get_questions(
            chapter_id=chapterId,
            marks=marks,
            difficulty=difficulty,
            q_type=type,
            search=search,
            subject=subject,
        )
    elif caller.get("role") != "admin":
        allowed = caller.get("allowedSubjects") or []
        questions = []
        for subj in allowed:
            questions.extend(
                db.get_questions(
                    chapter_id=chapterId,
                    marks=marks,
                    difficulty=difficulty,
                    q_type=type,
                    search=search,
                    subject=subj,
                )
            )
    else:
        questions = db.get_questions(
            chapter_id=chapterId,
            marks=marks,
            difficulty=difficulty,
            q_type=type,
            search=search,
            subject=None,
        )
    return {
        "totalFound": len(questions),
        "questions": questions,
    }


@router.post("", summary="Add / Author New Question with Stepwise Rubric")
async def add_question(payload: QuestionCreateRequest, authorization: Optional[str] = Header(None)):
    """
    Creates a teacher-authored or imported question with stepwise marking rubrics.
    """
    caller = require_caller(authorization)
    data = payload.model_dump(exclude_unset=True)
    require_subject_access(caller, data.get("subject"))
    result = db.add_question(data)
    db.add_audit_log(
        user=caller["name"],
        action=f"Created new question '{result['questionId']}' in Question Bank",
    )
    return result

