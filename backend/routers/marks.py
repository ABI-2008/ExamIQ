"""
Marks Management & Discrepancy Intelligence Router
"""

from typing import Optional
from fastapi import APIRouter, Header, HTTPException, status
from backend.database import db
from backend.models import BatchMarksImportRequest
from backend.routers.deps import require_caller

router = APIRouter(prefix="/marks", tags=["Marks Management"])


@router.get("/{class_id}/{test_id}", summary="Get Class Marks Grid with Discrepancy Flags")
async def get_marks(
    class_id: str = "12-A",
    test_id: str = "UT2",
    authorization: Optional[str] = Header(None),
):
    """
    Returns question-wise and total marks for all enrolled students with AI vs Teacher delta.
    """
    require_caller(authorization)
    students_list = []
    for s in db.marks_ledger:
        flags = [s["flag"]] if s.get("flag") else []
        students_list.append({
            "rollNo": s["rollNo"],
            "name": s["name"],
            "q1": s.get("q1", 0),
            "q2": s.get("q2", 0),
            "q3": s.get("q3", 0),
            "q4": s.get("q4", 0),
            "q5": s.get("q5", 0),
            "totalMarks": s.get("total", 0),
            "maxMarks": s.get("maxTotal", 16),
            "flags": flags,
        })

    if students_list:
        avg = round(
            sum((s["totalMarks"] / (s["maxMarks"] or 16.0)) * 100 for s in students_list) / len(students_list),
            1,
        )
    else:
        avg = 0.0

    return {
        "classId": class_id,
        "testId": test_id,
        "classAverage": avg,
        "totalStudents": len(students_list),
        "students": students_list,
    }


@router.post("/batch-import", summary="Import Marks from CSV or Excel Spreadsheet")
async def batch_import_marks(payload: BatchMarksImportRequest, authorization: Optional[str] = Header(None)):
    """
    Validates roll numbers, computes section totals, and flags arithmetic discrepancies.
    """
    caller = require_caller(authorization)
    processed = 0
    discrepancies = 0

    for row in payload.csvRows:
        roll = row.get("rollNo")
        existing = next((s for s in db.marks_ledger if s["rollNo"] == roll), None)
        if not existing:
            continue
        for q_key in ("q1", "q2", "q3", "q4", "q5"):
            if q_key in row and row[q_key] is not None:
                try:
                    val = float(row[q_key])
                except (TypeError, ValueError):
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Invalid numeric mark for '{q_key}' on rollNo '{roll}'",
                    )
                if val < 0:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Negative mark for '{q_key}' on rollNo '{roll}'",
                    )
                existing[q_key] = val
        computed_total = sum(float(existing.get(q, 0) or 0) for q in ("q1", "q2", "q3", "q4", "q5"))
        if "total" in row and row["total"] is not None:
            try:
                if abs(float(row["total"]) - computed_total) > 1e-6:
                    discrepancies += 1
            except (TypeError, ValueError):
                discrepancies += 1
        existing["total"] = computed_total
        processed += 1

    db.add_audit_log(
        user=caller["name"],
        action=f"Batch-imported {processed} student score records for assessment '{payload.testId}'",
    )

    return {
        "status": "imported",
        "rowsProcessed": processed,
        "discrepanciesDetected": discrepancies,
    }

