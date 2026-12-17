"""
AI Question Paper Generator Router
Synthesizes board-standard examination blueprints conforming strictly to
Tamil Nadu State Board Class 12 patterns and curriculum progress locks.
"""

import time
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, File, Form, Header, HTTPException, Query, Response, UploadFile, status
from fastapi.concurrency import run_in_threadpool
from backend.database import db
from backend.models import PaperGenerateRequest, PaperRegenerateRequest
from backend.routers.deps import require_caller, require_subject_access, safe_filename_part
from backend.services.format_parser import (
    extract_text_from_upload,
    paper_format_store,
    parse_paper_format_text,
)
from backend.services.paper_generator import generate_exam_paper, swap_question_in_paper
from backend.services.paper_exporter import export_paper_to_pdf, export_paper_to_docx

MAX_FORMAT_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB

router = APIRouter(prefix="/papers", tags=["AI Question Paper Generator"])


# Fallback pool of curated TN State Board questions for backwards compatibility
PART1_MCQS = [
    {
        "no": 1,
        "number": 1,
        "textEn": "If A is a non-singular matrix of order 3x3, then |adj A| is equal to:",
        "textTa": "A என்பது 3x3 வரிசையுடைய பூஜ்ஜியமற்ற அணிக்கோவை எனில் |adj A| என்பது:",
        "marks": 1,
        "type": "MCQ",
        "question_type": "MCQ",
        "options": ["|A|", "|A|^2", "|A|^3", "3|A|"],
        "answer": "|A|^2",
        "chapter": "Ch 1: Matrices",
        "difficulty": "Easy",
        "source": "past-paper:2024"
    },
    {
        "no": 2,
        "number": 2,
        "textEn": "The value of i + i^2 + i^3 + i^4 is:",
        "textTa": "i + i^2 + i^3 + i^4 -ன் மதிப்பு:",
        "marks": 1,
        "type": "MCQ",
        "question_type": "MCQ",
        "options": ["0", "1", "-1", "i"],
        "answer": "0",
        "chapter": "Ch 2: Complex Numbers",
        "difficulty": "Easy",
        "source": "past-paper:2023"
    },
    {
        "no": 3,
        "number": 3,
        "textEn": "A polynomial equation in x of degree n has exactly:",
        "textTa": "n படியுள்ள ஒரு பல்லுறுப்புக் கோவை சமன்பாட்டிற்கு எத்தனை மூலங்கள் இருக்கும்?",
        "marks": 1,
        "type": "MCQ",
        "question_type": "MCQ",
        "options": ["n roots", "1 root", "2n roots", "infinite roots"],
        "answer": "n roots",
        "chapter": "Ch 3: Theory of Equations",
        "difficulty": "Medium",
        "source": "past-paper:2022"
    }
]

PART2_SHORT = [
    {
        "no": 4,
        "number": 4,
        "textEn": "Find the rank of the matrix [[2, -4], [-1, 2]].",
        "textTa": "[[2, -4], [-1, 2]] என்ற அணியின் தரத்தைக் காண்க.",
        "marks": 2,
        "type": "Short",
        "question_type": "Short",
        "chapter": "Ch 1: Matrices",
        "answer": "rho(A) = 1",
        "difficulty": "Easy",
        "source": "past-paper:2024"
    },
    {
        "no": 5,
        "number": 5,
        "textEn": "Simplify: (1 + i)^18.",
        "textTa": "(1 + i)^18 -ன் மதிப்பைக் காண்க.",
        "marks": 2,
        "type": "Short",
        "question_type": "Short",
        "chapter": "Ch 2: Complex Numbers",
        "answer": "512 i",
        "difficulty": "Medium",
        "source": "past-paper:2023"
    },
    {
        "no": 6,
        "number": 6,
        "isCompulsory": True,
        "textEn": "Form a polynomial equation with integer coefficients having sqrt(5) - sqrt(3) as a root.",
        "textTa": "sqrt(5) - sqrt(3) என்பதை ஒரு மூலமாகக் கொண்ட முழு எண் கெழுக்களுடைய பல்லுறுப்புக் கோவை சமன்பாட்டைக் காண்க.",
        "marks": 2,
        "type": "Short",
        "question_type": "Short",
        "chapter": "Ch 3: Theory of Equations",
        "answer": "x^4 - 16x^2 + 4 = 0",
        "difficulty": "Hard",
        "source": "past-paper:2021"
    }
]

PART3_BRIEF = [
    {
        "no": 7,
        "number": 7,
        "textEn": "State and prove the Triangle Inequality for any two complex numbers.",
        "textTa": "இரு கலப்பு எண்களுக்கு முக்கோண சமனின்மையை எழுதி நிறுவுக.",
        "marks": 3,
        "type": "Brief",
        "question_type": "Brief",
        "chapter": "Ch 2: Complex Numbers",
        "answer": "|z1 + z2| <= |z1| + |z2|",
        "difficulty": "Medium",
        "source": "past-paper:2024"
    },
    {
        "no": 8,
        "number": 8,
        "textEn": "Solve: 2x - y = 5, 3x + 2y = 11 using Cramer's Rule.",
        "textTa": "கிரேமரின் விதியைப் பயன்படுத்தித் தீர்க்க: 2x - y = 5, 3x + 2y = 11.",
        "marks": 3,
        "type": "Brief",
        "question_type": "Brief",
        "chapter": "Ch 1: Matrices",
        "answer": "x = 3, y = 1",
        "difficulty": "Medium",
        "source": "past-paper:2023"
    }
]

PART4_LONG = [
    {
        "no": 9,
        "number": 9,
        "isEitherOr": True,
        "textEn": "(a) If A = [[-8, 1, 4], [4, 4, 7], [1, -8, 4]], prove that A^-1 = (1/9) A^T.\nOR\n(b) Solve by Gauss Elimination: 2x - 2y + 3z = 2, x + 2y - z = 3, 3x - y + 2z = 1.",
        "textTa": "(அ) A = [[-8, 1, 4], [4, 4, 7], [1, -8, 4]] எனில் A^-1 = (1/9) A^T என நிறுவுக.\nஅல்லது\n(ஆ) காசியன் நீக்கல் முறையில் தீர்க்க: 2x - 2y + 3z = 2, x + 2y - z = 3, 3x - y + 2z = 1.",
        "marks": 5,
        "type": "Long",
        "question_type": "Long",
        "chapter": "Ch 1: Matrices",
        "answer": "A^-1 = (1/9) A^T verified. (b) x = 1, y = 2, z = 3.",
        "difficulty": "Medium",
        "source": "past-paper:2024"
    },
    {
        "no": 10,
        "number": 10,
        "isEitherOr": True,
        "textEn": "(a) Simplify [(1 + sin(pi/10) + i cos(pi/10)) / (1 + sin(pi/10) - i cos(pi/10))]^10.\nOR\n(b) Find all cube roots of sqrt(3) + i.",
        "textTa": "(அ) [(1 + sin(pi/10) + i cos(pi/10)) / (1 + sin(pi/10) - i cos(pi/10))]^10 -ன் மதிப்பைக் காண்க.\nஅல்லது\n(ஆ) sqrt(3) + i -ன் மூன்றாம் படி மூலங்களை காண்க.",
        "marks": 5,
        "type": "Long",
        "question_type": "Long",
        "chapter": "Ch 2: Complex Numbers",
        "answer": "(a) -1. (b) 2^(1/3) cis((pi/6 + 2k pi)/3), k = 0, 1, 2.",
        "difficulty": "Hard",
        "source": "past-paper:2023"
    }
]


def detect_subject_from_request(payload: PaperGenerateRequest) -> str:
    """Detects target subject from explicit field or title."""
    if payload.subject:
        return payload.subject

    title = (payload.title or "").lower()
    subject_map = {
        "tamil": "Tamil",
        "english": "English",
        "physics": "Physics",
        "chem": "Chemistry",
        "account": "Accountancy",
        "commer": "Commerce",
        "computer science": "Computer Science",
        "computer app": "Computer Applications",
        "automobile": "Automobile Technology",
        "math": "Mathematics",
    }
    for key, sub in subject_map.items():
        if key in title:
            return sub

    return "Mathematics" if "math" in title else "Physics"


def _infer_subject_from_paper_id(paper_id: str) -> str:
    pid = (paper_id or "").upper()
    code_map = {
        "-TAM-": "Tamil",
        "-ENG-": "English",
        "-PHY-": "Physics",
        "-CHE-": "Chemistry",
        "-MAT-": "Mathematics",
        "-COM-": "Commerce",
        "-ACC-": "Accountancy",
        "-CSC-": "Computer Science",
        "-CAP-": "Computer Applications",
        "-AUT-": "Automobile Technology",
    }
    for token, subj in code_map.items():
        if token in pid:
            return subj
    return "Mathematics" if "MAT" in pid else "Physics"


@router.get("/formats", summary="List Uploaded Question Paper Formats (PDF / Word)")
async def list_paper_formats(authorization: Optional[str] = Header(None)):
    caller = require_caller(authorization)
    formats = paper_format_store.list_formats(
        allowed_subjects=caller.get("allowedSubjects", []),
        is_admin=(caller.get("role") == "admin"),
    )
    return {"total": len(formats), "formats": formats}


@router.post("/formats/upload", summary="Upload Question Paper Format (PDF or Word ONLY)")
async def upload_paper_format(
    file: UploadFile = File(...),
    targetRole: str = Form("admin"),
    subject: str = Form("Physics"),
    authorization: Optional[str] = Header(None),
):
    caller = require_caller(authorization)
    require_subject_access(caller, subject)
    if caller.get("role") != "admin":
        targetRole = caller.get("email") or caller.get("role") or "staff"

    raw_bytes = await file.read(MAX_FORMAT_UPLOAD_BYTES + 1)
    if len(raw_bytes) > MAX_FORMAT_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Uploaded format file exceeds 10 MB limit",
        )
    try:
        file_type, extracted_text = await run_in_threadpool(
            extract_text_from_upload, file.filename or "", raw_bytes
        )
        parsed = parse_paper_format_text(
            text=extracted_text,
            subject=subject,
            filename=file.filename or "format",
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    saved = paper_format_store.save_uploaded_format(
        target_role=targetRole,
        subject=subject,
        filename=file.filename or "uploaded_format",
        file_type=file_type,
        parsed=parsed,
        uploaded_by=caller["name"],
    )

    db.add_audit_log(
        user=caller["name"],
        action=f"Uploaded {file_type.upper()} paper format '{saved['filename']}' for role '{saved['targetRole']}' ({saved['subject']}, {saved['totalMarks']}M)",
    )
    return {"status": "uploaded", "format": saved}


@router.delete("/formats/{format_id}", summary="Delete / Reset Uploaded Question Paper Format")
async def delete_paper_format(format_id: str, authorization: Optional[str] = Header(None)):
    caller = require_caller(authorization)
    existing = next((f for f in paper_format_store.list_formats(is_admin=True) if f["formatId"] == format_id), None)
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Format not found")

    if caller.get("role") != "admin":
        require_subject_access(caller, existing.get("subject"))
        owner_role = (existing.get("targetRole") or "").lower()
        if owner_role not in (caller.get("email", "").lower(), caller.get("role", "").lower()):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this format")

    removed = paper_format_store.delete_format(format_id)
    if not removed:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Format not found")
    db.add_audit_log(
        user=caller["name"],
        action=f"Removed uploaded paper format '{removed['filename']}' ({removed['targetRole']} / {removed['subject']})",
    )
    return {"status": "deleted", "formatId": format_id}


@router.post("/generate", summary="Generate Complete Question Paper via AI Blueprint Engine")
async def generate_paper(payload: PaperGenerateRequest, authorization: Optional[str] = Header(None)):
    """
    Generates a balanced question paper conforming strictly to TN State Board pattern
    (or the active user/role's uploaded PDF/Word format) while enforcing Rule 1.
    """
    caller = require_caller(authorization)
    subject = detect_subject_from_request(payload)
    require_subject_access(caller, subject)

    lock_enforced = payload.taughtTopicsOnly if payload.taughtTopicsOnly is not None else db.lock_active
    enrichment_allowed = payload.enrichmentPreviewAllowed if payload.enrichmentPreviewAllowed is not None else db.enrichment_preview_allowed
    if payload.includePublicExamArchive is not None:
        include_pub = payload.includePublicExamArchive
    elif payload.includePublicExamArchives is not None:
        include_pub = payload.includePublicExamArchives
    elif payload.includePublicExamQuestions is not None:
        include_pub = payload.includePublicExamQuestions
    else:
        include_pub = True

    total_marks = payload.totalMarks or 50
    duration = payload.durationMinutes or (payload.duration or 90)
    book_back_ratio = (
        int(round(payload.includeBookBackRatio * 100))
        if payload.includeBookBackRatio is not None and payload.bookBackRatio is None
        else (payload.bookBackRatio if payload.bookBackRatio is not None else 60)
    )

    custom_format = None
    if payload.useUploadedFormat is not False:
        if payload.uploadedFormat and isinstance(payload.uploadedFormat, dict):
            custom_format = payload.uploadedFormat
        else:
            custom_format = paper_format_store.resolve_format(
                subject=subject,
                user_email=caller.get("email"),
                user_role=caller.get("role"),
            )

    try:
        paper = await run_in_threadpool(
            generate_exam_paper,
            subject=subject,
            title=payload.title or f"Class 12 Examination — {subject}",
            class_id=payload.classId or "12-A",
            total_marks=total_marks,
            duration_minutes=duration,
            language=payload.language or "bilingual",
            taught_topics_only=lock_enforced,
            enrichment_preview_allowed=enrichment_allowed,
            include_public_archive=include_pub,
            book_back_ratio=book_back_ratio,
            difficulty_mix=payload.difficultyMix,
            custom_format=custom_format,
        )
    except KeyError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid uploadedFormat structure: missing {exc}",
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate question paper: {exc}",
        )

    db.save_generated_paper(paper)
    db.add_audit_log(
        user=caller["name"],
        action=f"Generated Question Paper '{paper['paperId']}' ({total_marks} Marks, Subject: {subject}, Lock: {'Enforced' if lock_enforced else 'Disabled'})",
    )
    return paper


@router.post("/regenerate-question", summary="Swap / Regenerate Individual Question in Paper")
async def regenerate_question(payload: PaperRegenerateRequest, authorization: Optional[str] = Header(None)):
    """
    Swaps an individual question in the paper with an equivalent question testing
    the same concept/marks from the past-paper dataset, preventing duplicates.
    """
    caller = require_caller(authorization)
    paper = db.generated_papers.get(payload.paperId)
    if not paper:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Paper '{payload.paperId}' not found")

    require_subject_access(caller, paper.get("subjectRaw") or payload.subject)
    replacement = await run_in_threadpool(
        swap_question_in_paper,
        paper=paper,
        current_q_id_or_no=payload.currentQuestionId,
        reason=payload.reason or "User requested variant",
    )
    if not replacement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No alternative question available for '{payload.currentQuestionId}' in paper '{payload.paperId}'",
        )

    db.add_audit_log(
        user=caller["name"],
        action=f"Swapped question '{payload.currentQuestionId}' in paper '{payload.paperId}'. Reason: {payload.reason or 'User requested'}",
    )
    return {"status": "success", "replacementQuestion": replacement}


@router.get("/{paper_id}/export/pdf", summary="Export Question Paper or Answer Key to PDF")
async def export_pdf(
    paper_id: str,
    include_answers: bool = Query(False, description="Whether to include answer key and marking schemes"),
    authorization: Optional[str] = Header(None),
):
    """
    Exports the generated question paper (or answer key) as an A4 PDF document
    with embedded Noto Sans Tamil typography.
    """
    caller = require_caller(authorization)
    paper = db.generated_papers.get(paper_id)
    if not paper:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Paper '{paper_id}' not found")
    require_subject_access(caller, paper.get("subjectRaw"))

    pdf_bytes = await run_in_threadpool(export_paper_to_pdf, paper, include_answers=include_answers)
    safe_id = safe_filename_part(paper_id, "ExamIQ-Paper")
    filename = f"{safe_id}_{'AnswerKey' if include_answers else 'Paper'}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/export/pdf", summary="Export Provided Paper JSON directly to PDF")
async def export_pdf_from_payload(
    paper: Dict[str, Any],
    include_answers: bool = Query(False, description="Whether to include answer key and marking schemes"),
    authorization: Optional[str] = Header(None),
):
    """Exports a client-held generated paper object directly to A4 PDF."""
    caller = require_caller(authorization)
    if not isinstance(paper, dict) or not isinstance(paper.get("sections"), list):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid paper payload: 'sections' list is required")
    require_subject_access(caller, paper.get("subjectRaw"))

    try:
        pdf_bytes = await run_in_threadpool(export_paper_to_pdf, paper, include_answers=include_answers)
    except (TypeError, ValueError, KeyError, AttributeError) as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid paper payload: {exc}")

    safe_id = safe_filename_part(paper.get("paperId", "ExamIQ-Paper"), "ExamIQ-Paper")
    filename = f"{safe_id}_{'AnswerKey' if include_answers else 'Paper'}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{paper_id}/export/docx", summary="Export Question Paper or Answer Key to DOCX")
async def export_docx(
    paper_id: str,
    include_answers: bool = Query(False, description="Whether to include answer key and marking schemes"),
    authorization: Optional[str] = Header(None),
):
    """
    Exports the generated question paper (or answer key) as a formatted Microsoft Word document (.docx).
    """
    caller = require_caller(authorization)
    paper = db.generated_papers.get(paper_id)
    if not paper:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Paper '{paper_id}' not found")
    require_subject_access(caller, paper.get("subjectRaw"))

    docx_bytes = await run_in_threadpool(export_paper_to_docx, paper, include_answers=include_answers)
    safe_id = safe_filename_part(paper_id, "ExamIQ-Paper")
    filename = f"{safe_id}_{'AnswerKey' if include_answers else 'Paper'}.docx"

    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/export/docx", summary="Export Provided Paper JSON directly to DOCX")
async def export_docx_from_payload(
    paper: Dict[str, Any],
    include_answers: bool = Query(False, description="Whether to include answer key and marking schemes"),
    authorization: Optional[str] = Header(None),
):
    """Exports a client-held generated paper object directly to Microsoft Word (.docx)."""
    caller = require_caller(authorization)
    if not isinstance(paper, dict) or not isinstance(paper.get("sections"), list):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid paper payload: 'sections' list is required")
    require_subject_access(caller, paper.get("subjectRaw"))

    try:
        docx_bytes = await run_in_threadpool(export_paper_to_docx, paper, include_answers=include_answers)
    except (TypeError, ValueError, KeyError, AttributeError) as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid paper payload: {exc}")

    safe_id = safe_filename_part(paper.get("paperId", "ExamIQ-Paper"), "ExamIQ-Paper")
    filename = f"{safe_id}_{'AnswerKey' if include_answers else 'Paper'}.docx"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
