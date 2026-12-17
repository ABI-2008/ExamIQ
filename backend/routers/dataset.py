"""
Dataset Management Router
Exposes endpoints to view past-paper dataset status and trigger ingestion rebuilds.
"""

from typing import Optional
from fastapi import APIRouter, Header, HTTPException, status
from fastapi.concurrency import run_in_threadpool
from backend.services.access_store import access_store
from backend.services.qp_ingest import get_dataset_status, ingest_all

router = APIRouter(prefix="/dataset", tags=["Past Question Paper Dataset"])


@router.get("/status", summary="Retrieve Question Paper Dataset Ingestion Status")
async def dataset_status(authorization: Optional[str] = Header(None)):
    """
    Returns statistics on past-paper PDFs discovered, ingested questions,
    breakdown by year, subject, marks, repeated questions, and low-confidence items.
    """
    caller = access_store.resolve_token(authorization)
    if not caller:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    return await run_in_threadpool(get_dataset_status)


@router.post("/rebuild", summary="Rebuild Past Question Paper Dataset (Admin Only)")
async def dataset_rebuild(
    force: bool = False,
    authorization: Optional[str] = Header(None),
):
    """
    Triggers an incremental or forced re-ingestion of all question papers in 'qp dataset/'.
    """
    caller = access_store.resolve_token(authorization)
    if not caller:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Administrator authentication required")
    if caller.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only Administrators can rebuild the dataset")

    result = await run_in_threadpool(ingest_all, force=force)
    if isinstance(result, dict) and result.get("status") == "error":
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=result.get("message", "Dataset rebuild failed"))
    return {
        "message": "Dataset rebuild completed successfully.",
        "status": result,
    }

