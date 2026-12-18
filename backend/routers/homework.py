"""
AI Homework Generator Router
"""

import uuid
from typing import Optional
from fastapi import APIRouter, Header
from backend.database import db
from backend.models import HomeworkCreateRequest
from backend.routers.deps import require_caller

router = APIRouter(prefix="/homework", tags=["AI Homework Generator"])


@router.post("/create", summary="Create Differentiated or Class-Wide Homework Assignment")
async def create_homework(payload: HomeworkCreateRequest, authorization: Optional[str] = Header(None)):
    """
    Generates weak-topic or chapter-wise assignments with automatic submission tracking.
    """
    caller = require_caller(authorization)
    hw_id = f"HW-2026-{uuid.uuid4().hex[:6].upper()}"
    cls_obj = next((c for c in db.school_data.get("classes", []) if c["id"] == payload.classId), None)
    default_count = cls_obj["studentsCount"] if cls_obj else 46
    assigned_count = len(payload.targetedStudentIds) if payload.targetedStudentIds else default_count

    assignment = {
        "homeworkId": hw_id,
        "classId": payload.classId,
        "title": payload.title,
        "dueDate": payload.dueDate,
        "targetedStudentIds": payload.targetedStudentIds,
        "questionIds": payload.questionIds,
        "status": "assigned",
        "totalAssigned": assigned_count,
    }

    db.homework_assignments.append(assignment)
    db.add_audit_log(
        user=caller["name"],
        action=f"Dispatched homework assignment '{payload.title}' to {assigned_count} students in Class {payload.classId}",
    )

    return {
        "homeworkId": hw_id,
        "status": "assigned",
        "totalAssigned": assigned_count,
    }

