"""
Teaching Progress & Curricular Lock Router
Enforces Golden Rule 1: Prevents untaught topics from appearing in generated test papers.
"""

from typing import Optional
from fastapi import APIRouter, Header, HTTPException, status
from backend.database import db
from backend.models import (
    LockToggleRequest,
    LockToggleResponse,
    SubtopicStatusRequest,
    SubtopicStatusResponse,
)
from backend.routers.deps import require_caller, require_subject_access

router = APIRouter(prefix="/syllabus", tags=["Teaching Progress & Lock"])


@router.get("/{class_id}/{subject_id}", summary="Retrieve Structured Syllabus Hierarchy & Teaching Status")
async def get_syllabus(
    class_id: str = "12-A",
    subject_id: str = "maths",
    authorization: Optional[str] = Header(None),
):
    """
    Returns chapter, topic, subtopic hierarchy with completion statuses
    (not_started, in_progress, completed, revised) and current lock state.
    """
    caller = require_caller(authorization)
    res = db.get_syllabus(class_id=class_id, subject_id=subject_id)
    require_subject_access(caller, res.get("subject"))
    return res


@router.put("/lock/toggle", response_model=LockToggleResponse, summary="Toggle Teaching Progress Lock or Enrichment Preview")
async def toggle_lock(payload: LockToggleRequest, authorization: Optional[str] = Header(None)):
    """
    Enforces Rule 1: Prevents untaught topics from appearing in generated test papers.
    """
    caller = require_caller(authorization)
    return db.toggle_lock(
        class_id=payload.classId,
        lock_active=payload.lockActive,
        enrichment_allowed=payload.enrichmentPreviewAllowed,
        teacher_id=caller["id"],
        notes=payload.notes or "",
    )


@router.post("/subtopic/status", response_model=SubtopicStatusResponse, summary="Update Topic / Subtopic Teaching Status")
async def update_subtopic_status(payload: SubtopicStatusRequest, authorization: Optional[str] = Header(None)):
    """
    Marks a subtopic as not_started, in_progress, completed, or revised,
    updating eligibility for AI paper generation.
    """
    caller = require_caller(authorization)
    require_subject_access(caller, payload.subject)
    res = db.update_subtopic_status(
        class_id=payload.classId,
        subtopic_id=payload.subtopicId,
        new_status=payload.newStatus,
        completion_date=payload.completionDate,
        subject=payload.subject,
    )
    if res.get("status") == "not_found":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Subtopic '{payload.subtopicId}' not found",
        )
    return res

