"""
ExamIQ Question Paper Format Parser & Store
Accepts ONLY PDF (.pdf) or Word (.docx / .doc) question paper templates,
parses exam structure (title, duration, total marks, parts/sections, marks per question,
question counts, instructions), and persists per-role/subject formats.
"""

import io
import json
import pathlib
import re
import time
import uuid
from threading import Lock
from typing import Any, Dict, List, Optional, Tuple

import docx
import pymupdf

DATA_DIR = pathlib.Path(__file__).parent.parent / "data"
FORMATS_FILE = DATA_DIR / "paper_formats.json"

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc"}

WORD_NUMBER_MAP = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
    "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
    "eleven": 11, "twelve": 12, "fifteen": 15, "twenty": 20,
}


def validate_format_filename(filename: str) -> str:
    """Validates that the uploaded file is strictly PDF or Word (.pdf, .docx, .doc)."""
    name = (filename or "").strip()
    ext = pathlib.Path(name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError("Only PDF (.pdf) or Word (.docx, .doc) files are allowed.")
    return ext


def extract_text_from_upload(filename: str, raw_bytes: bytes) -> Tuple[str, str]:
    """Extracts plain text from PDF, DOCX, or DOC bytes. Returns (ext, extracted_text)."""
    ext = validate_format_filename(filename)
    if not raw_bytes:
        raise ValueError("Uploaded file is empty.")

    if ext == ".pdf":
        doc = None
        try:
            doc = pymupdf.open(stream=raw_bytes, filetype="pdf")
            pages = [page.get_text("text") for page in doc]
            text = "\n".join(pages).strip()
            return "pdf", text
        except Exception as exc:
            raise ValueError(f"Could not read PDF file: {exc}") from exc
        finally:
            if doc is not None:
                doc.close()

    if ext == ".docx":
        try:
            word_doc = docx.Document(io.BytesIO(raw_bytes))
            lines: List[str] = []
            for p in word_doc.paragraphs:
                if p.text.strip():
                    lines.append(p.text.strip())
            for tbl in word_doc.tables:
                for row in tbl.rows:
                    row_txt = " | ".join(c.text.strip() for c in row.cells if c.text.strip())
                    if row_txt:
                        lines.append(row_txt)
            return "docx", "\n".join(lines).strip()
        except Exception as exc:
            raise ValueError(f"Could not read Word (.docx) file: {exc}") from exc

    # Legacy .doc binary fallback text extraction
    decoded = raw_bytes.decode("utf-8", errors="ignore")
    if len(re.findall(r"[A-Za-z0-9]{3,}", decoded)) < 5:
        decoded = raw_bytes.decode("latin-1", errors="ignore")
    printable = re.findall(r"[A-Za-z0-9\s.,:;()\-/=+*%&'\"\n]{4,}", decoded)
    return "doc", "\n".join(s.strip() for s in printable if s.strip())


def _parse_int_or_word(token: str) -> Optional[int]:
    t = (token or "").strip().lower()
    if t.isdigit():
        return int(t)
    return WORD_NUMBER_MAP.get(t)


def parse_paper_format_text(
    text: str,
    subject: str,
    filename: str = "",
) -> Dict[str, Any]:
    """
    Parses extracted text from a PDF/Word question paper format into a validated blueprint.
    Falls back cleanly to standard subject scaling if specific part rows are not explicit.
    """
    from backend.services.paper_generator import get_subject_blueprint

    lines = [ln.strip() for ln in (text or "").splitlines() if ln.strip()]
    custom_header = ""
    for ln in lines[:6]:
        if any(kw in ln.lower() for kw in ("examination", "school", "test", "assessment", "model", "board", "government")):
            custom_header = ln[:140]
            break
    if not custom_header and lines:
        custom_header = lines[0][:140]

    # Detect Total / Maximum Marks
    detected_total = None
    m_marks = re.search(
        r"(?:max(?:imum)?\s*marks?|total\s*marks?|marks?)\s*[:\-=]?\s*(\d{2,3})",
        text or "",
        flags=re.IGNORECASE,
    )
    if m_marks:
        val = int(m_marks.group(1))
        if 10 <= val <= 200:
            detected_total = val

    # Detect Duration
    detected_duration = None
    m_hrs = re.search(r"time\s*(?:allowed)?\s*[:\-=]?\s*(\d+(?:\.\d+)?)\s*(?:hrs?|hours?)", text or "", flags=re.IGNORECASE)
    m_min = re.search(r"time\s*(?:allowed)?\s*[:\-=]?\s*(\d{2,3})\s*(?:mins?|minutes?)", text or "", flags=re.IGNORECASE)
    if m_min:
        detected_duration = int(m_min.group(1))
    elif m_hrs:
        detected_duration = int(round(float(m_hrs.group(1)) * 60))

    # Detect Part / Section blocks
    part_pattern = re.compile(
        r"(?:^|\n)\s*((?:PART|SECTION)\s*[-–—:]?\s*[IVXABCD1-4]+)\b([^\n]*(?:\n(?!(?:PART|SECTION)\s*[-–—:]?\s*[IVXABCD1-4]+\b)[^\n]*){0,4})",
        flags=re.IGNORECASE,
    )
    parsed_parts: List[Dict[str, Any]] = []
    seen_part_names = set()

    for match in part_pattern.finditer(text or ""):
        raw_name = re.sub(r"\s+", " ", match.group(1)).strip().title()
        # Normalize "Part - I" -> "Part I"
        norm_name = re.sub(r"\s*[-–—:]\s*", " ", raw_name).strip()
        # Ensure Roman numeral uppercase
        tokens = norm_name.split()
        if len(tokens) == 2:
            norm_name = f"{tokens[0]} {tokens[1].upper()}"
        if norm_name in seen_part_names:
            continue

        block = f"{match.group(1)} {match.group(2)}"
        # Look for multiplication patterns like "15 x 1 = 15", "6 x 2 = 12", "10 x 3 = 30", "5x5=25"
        m_mul = re.search(r"(\d+)\s*[xX*×]\s*(\d+)\s*=\s*(\d+)", block)
        marks_per_q = None
        ans_cnt = None
        sec_marks = None
        total_qs = None

        if m_mul:
            a, b, c = int(m_mul.group(1)), int(m_mul.group(2)), int(m_mul.group(3))
            if a * b == c:
                # Typically count x marks = total (except when marks is 1,2,3,5)
                if b in (1, 2, 3, 4, 5, 10) and a >= 1:
                    ans_cnt, marks_per_q, sec_marks = a, b, c
                elif a in (1, 2, 3, 4, 5, 10) and b >= 1:
                    marks_per_q, ans_cnt, sec_marks = a, b, c

        if marks_per_q is None:
            m_each = re.search(r"(\d+)\s*marks?\s*(?:each)?", block, flags=re.IGNORECASE)
            if m_each and int(m_each.group(1)) in (1, 2, 3, 4, 5, 6, 8, 10):
                marks_per_q = int(m_each.group(1))

        m_any = re.search(r"answer\s+any\s+([a-zA-Z0-9]+)\s+(?:questions?|out\s+of\s+(\d+))", block, flags=re.IGNORECASE)
        if m_any and ans_cnt is None:
            ans_cnt = _parse_int_or_word(m_any.group(1))

        m_out_of = re.search(r"out\s+of\s+(\d+)", block, flags=re.IGNORECASE)
        if m_out_of:
            total_qs = int(m_out_of.group(1))

        # Check explicit numbered items inside block if total_qs not found
        if marks_per_q and ans_cnt:
            if not sec_marks:
                sec_marks = marks_per_q * ans_cnt
            if not total_qs:
                if "any" in block.lower() and marks_per_q in (2, 3):
                    total_qs = ans_cnt + 2
                else:
                    total_qs = ans_cnt

            is_either = bool(
                "either" in block.lower()
                or (re.search(r"\bor\b", block, flags=re.IGNORECASE) and marks_per_q >= 5)
            )
            has_comp = "compulsory" in block.lower()
            q_type = (
                "MCQ" if marks_per_q == 1
                else "Short" if marks_per_q == 2
                else "Brief" if marks_per_q == 3
                else "Either-or" if is_either
                else "Long"
            )
            instr_line = block.strip().splitlines()[0] if block.strip() else f"Answer {ans_cnt} questions."
            if len(block.strip().splitlines()) > 1:
                instr_line = block.strip().splitlines()[1].strip()[:160]

            seen_part_names.add(norm_name)
            part_obj: Dict[str, Any] = {
                "name": norm_name,
                "nameTamil": norm_name.replace("Part", "பகுதி").replace("Section", "பிரிவு"),
                "marks_per_question": marks_per_q,
                "total_questions": max(total_qs, ans_cnt),
                "answer_count": ans_cnt,
                "instructions_en": instr_line or f"Answer {ans_cnt} questions ({marks_per_q} marks each).",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும்." if ans_cnt == total_qs else f"ஏதேனும் {ans_cnt} வினாக்களுக்கு விடையளிக்கவும்.",
                "question_type": q_type,
                "section_marks": sec_marks,
                "is_either_or": is_either,
            }
            if has_comp:
                part_obj["has_compulsory"] = True
                part_obj["compulsory_question_index"] = max(0, max(total_qs, ans_cnt) - 1)
            parsed_parts.append(part_obj)

    if parsed_parts:
        calc_total = sum(p["answer_count"] * p["marks_per_question"] for p in parsed_parts)
        final_total = calc_total
        final_parts = parsed_parts
        parse_mode = "extracted_parts"
    else:
        target_subject = subject if subject and subject != "ALL" else "Physics"
        fallback_marks = detected_total or (90 if target_subject in ("Mathematics", "Commerce", "Accountancy") else 70)
        bp = get_subject_blueprint(target_subject, fallback_marks)
        final_total = bp["totalMarks"]
        final_parts = bp["parts"]
        parse_mode = "template_header_with_board_parts"

    return {
        "filename": filename,
        "customHeader": custom_header,
        "totalMarks": final_total,
        "durationMinutes": detected_duration or (180 if final_total >= 70 else 90),
        "parts": final_parts,
        "parseMode": parse_mode,
        "extractedPreview": "\n".join(lines[:12])[:900],
    }


class PaperFormatStore:
    """Thread-safe persistent store for uploaded PDF/Word paper formats per role & subject."""

    def __init__(self, formats_path: pathlib.Path = FORMATS_FILE):
        self._path = formats_path
        self._lock = Lock()
        self._formats: List[Dict[str, Any]] = []
        self._load()

    def _load(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        if self._path.exists():
            try:
                with open(self._path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                if isinstance(data, list):
                    self._formats = data
                    return
            except Exception as exc:
                raise RuntimeError(f"Failed to load paper formats at {self._path}: {exc}") from exc
        self._formats = []

    def _save(self) -> None:
        import os
        import tempfile
        self._path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp_path = tempfile.mkstemp(dir=str(self._path.parent), prefix=".formats_", suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(self._formats, f, indent=2, ensure_ascii=False)
            os.replace(tmp_path, self._path)
        except Exception:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
            raise

    def save_uploaded_format(
        self,
        *,
        target_role: str,
        subject: str,
        filename: str,
        file_type: str,
        parsed: Dict[str, Any],
        uploaded_by: str,
    ) -> Dict[str, Any]:
        norm_role = (target_role or "admin").strip().lower()
        norm_subj = (subject or "ALL").strip()
        fmt_id = f"FMT-{uuid.uuid4().hex[:8].upper()}"

        entry = {
            "formatId": fmt_id,
            "targetRole": norm_role,
            "subject": norm_subj,
            "filename": filename,
            "fileType": file_type,
            "customHeader": parsed.get("customHeader", ""),
            "totalMarks": parsed["totalMarks"],
            "durationMinutes": parsed["durationMinutes"],
            "parts": parsed["parts"],
            "parseMode": parsed.get("parseMode", "extracted_parts"),
            "extractedPreview": parsed.get("extractedPreview", ""),
            "uploadedBy": uploaded_by,
            "uploadedAt": int(time.time()),
        }

        with self._lock:
            # Replace existing format for same (targetRole, subject)
            self._formats = [
                f for f in self._formats
                if not (f["targetRole"] == norm_role and f["subject"].lower() == norm_subj.lower())
            ]
            self._formats.insert(0, entry)
            self._save()

        return entry

    def list_formats(self, allowed_subjects: Optional[List[str]] = None, is_admin: bool = True) -> List[Dict[str, Any]]:
        with self._lock:
            items = list(self._formats)
        if is_admin or not allowed_subjects:
            return items
        allowed_lower = {s.lower() for s in allowed_subjects}
        return [
            f for f in items
            if f["subject"].lower() in allowed_lower or f["subject"] == "ALL"
        ]

    def resolve_format(
        self,
        subject: str,
        user_email: Optional[str] = None,
        user_role: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        """
        Resolves custom format priority:
        1. Specific user email + subject
        2. User role + subject (e.g. 'staff' + 'Physics', or 'admin' + 'Physics')
        3. Specific user email + 'ALL'
        4. User role + 'ALL' (e.g. Admin global format)
        """
        subj_l = (subject or "").strip().lower()
        email_l = (user_email or "").strip().lower()
        role_l = (user_role or "").strip().lower()

        with self._lock:
            items = list(self._formats)

        candidates = [
            (email_l, subj_l),
            (role_l, subj_l),
            ("staff" if role_l == "teacher" else role_l, subj_l),
            (email_l, "all"),
            (role_l, "all"),
            ("staff" if role_l == "teacher" else role_l, "all"),
        ]
        for r_key, s_key in candidates:
            if not r_key:
                continue
            for f in items:
                if f["targetRole"].lower() == r_key and f["subject"].lower() == s_key:
                    return f
        return None

    def delete_format(self, format_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            for idx, f in enumerate(self._formats):
                if f["formatId"] == format_id:
                    removed = self._formats.pop(idx)
                    self._save()
                    return removed
        return None


paper_format_store = PaperFormatStore()
