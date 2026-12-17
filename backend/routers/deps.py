"""
Shared Authentication & Authorization Helpers for ExamIQ Routers.
"""

from typing import Optional
from fastapi import HTTPException, status
from backend.services.access_store import access_store


def require_caller(authorization: Optional[str]) -> dict:
    """Resolve and require a valid Bearer token; raises 401 otherwise."""
    caller = access_store.resolve_token(authorization)
    if not caller:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )
    return caller


def require_admin(authorization: Optional[str]) -> dict:
    """Require an authenticated admin user; raises 401 or 403 otherwise."""
    caller = require_caller(authorization)
    if caller.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges required",
        )
    return caller


def require_subject_access(caller: dict, subject: Optional[str]) -> None:
    """Ensure non-admin callers are allotted the requested subject."""
    if caller.get("role") == "admin" or not subject:
        return
    allowed = [s.lower() for s in caller.get("allowedSubjects", [])]
    if subject.strip().lower() not in allowed:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Access denied: '{subject}' is not allotted to your account",
        )


def safe_filename_part(value: str, fallback: str = "export") -> str:
    """Sanitize an identifier for safe use inside Content-Disposition filename."""
    cleaned = "".join(ch for ch in str(value or "") if ch.isalnum() or ch in ("-", "_"))
    return cleaned or fallback
