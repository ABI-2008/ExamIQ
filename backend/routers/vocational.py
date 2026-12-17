"""
Vocational Education Intelligence Router
"""

from typing import Optional
from fastapi import APIRouter, Header, HTTPException, status
from backend.database import db
from backend.routers.deps import require_caller

router = APIRouter(prefix="/vocational", tags=["Vocational Education Intelligence"])


@router.get("", summary="List All Vocational Trade Modules")
async def list_vocational_trades(authorization: Optional[str] = Header(None)):
    """
    Returns vocational trades with practical workshop rubrics and competencies.
    """
    require_caller(authorization)
    return db.vocational


@router.get("/{trade_code}", summary="Get Vocational Trade Modules & Workshop Rubrics")
async def get_vocational_trade(
    trade_code: str = "452",
    authorization: Optional[str] = Header(None),
):
    """
    Retrieves trade syllabus, practical rubrics, and skill assessment logs.
    """
    require_caller(authorization)
    trade = next((t for t in db.vocational if t["tradeCode"] == trade_code), None)
    if not trade:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vocational trade '{trade_code}' not found",
        )

    return {
        "tradeCode": trade["tradeCode"],
        "tradeName": trade["name"],
        "nameTamil": trade.get("nameTamil"),
        "enrolledStudents": trade.get("enrolledStudents", 35),
        "modules": trade.get("modules", []),
        "practicalRubrics": trade.get("practicalRubrics", []),
    }

