"""
Platform Administration, User Access Management & Security Router
"""

from typing import Optional
from fastapi import APIRouter, Header, HTTPException, status
from backend.database import db
from backend.models import UserCreateRequest, UserUpdateRequest
from backend.services.access_store import SUBJECTS_CATALOG, access_store

router = APIRouter(prefix="/admin", tags=["Admin & Security"])


def _require_admin(authorization: Optional[str]) -> dict:
    caller = access_store.resolve_token(authorization)
    if not caller:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Administrator authentication required",
        )
    if caller.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Administrators can manage user logins and subject access",
        )
    return caller


@router.get("/audit-logs", summary="Retrieve System Audit Trails")
async def get_audit_logs(authorization: Optional[str] = Header(None)):
    """
    Tracks teacher approvals, mark adjustments, lock overrides, and login activity.
    """
    _require_admin(authorization)
    return {
        "totalLogs": len(db.audit_logs),
        "logs": db.audit_logs,
    }


@router.get("/schools", summary="List Connected School Tenants (U-DISE Registry)")
async def get_schools(authorization: Optional[str] = Header(None)):
    """
    Returns verified government and aided school tenants with U-DISE IDs.
    """
    _require_admin(authorization)
    return {
        "total": len(db.school_data["schools"]),
        "schools": db.school_data["schools"],
    }


@router.get("/users", summary="List All Users and Subject Access Permissions (Admin Only)")
async def list_users(authorization: Optional[str] = Header(None)):
    _require_admin(authorization)
    users = access_store.list_users()
    return {
        "total": len(users),
        "subjectsCatalog": SUBJECTS_CATALOG,
        "users": users,
    }


@router.post("/users", summary="Create New Staff or Admin Login with Subject Access (Admin Only)")
async def create_user(payload: UserCreateRequest, authorization: Optional[str] = Header(None)):
    caller = _require_admin(authorization)
    try:
        created = access_store.create_user(
            email=payload.email,
            password=payload.password,
            name=payload.name,
            role=payload.role,
            allowed_subjects=payload.allowedSubjects,
            classes_assigned=payload.classesAssigned,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    db.add_audit_log(
        user=caller["name"],
        action=f"Granted '{created['role']}' access to '{created['email']}' for subjects: {', '.join(created['allowedSubjects'])}",
    )
    return {"status": "created", "user": created}


@router.put("/users/{email}", summary="Update Staff Role or Allowed Subjects (Admin Only)")
async def update_user(email: str, payload: UserUpdateRequest, authorization: Optional[str] = Header(None)):
    caller = _require_admin(authorization)
    try:
        updated = access_store.update_user(
            email=email,
            name=payload.name,
            role=payload.role,
            allowed_subjects=payload.allowedSubjects,
            password=payload.password,
        )
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    db.add_audit_log(
        user=caller["name"],
        action=f"Updated access for '{updated['email']}' (Role: {updated['role']}, Subjects: {', '.join(updated['allowedSubjects'])})",
    )
    return {"status": "updated", "user": updated}


@router.delete("/users/{email}", summary="Revoke / Delete User Login Access (Admin Only)")
async def delete_user(email: str, authorization: Optional[str] = Header(None)):
    caller = _require_admin(authorization)
    try:
        removed = access_store.delete_user(email=email)
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    db.add_audit_log(
        user=caller["name"],
        action=f"Revoked and deleted access for '{removed['email']}'",
    )
    return {"status": "deleted", "email": removed["email"]}
