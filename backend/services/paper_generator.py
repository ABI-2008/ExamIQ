"""
JM Vertex ExamIQ - Past Question Paper Generation Engine
Synthesizes board-standard examinations conforming strictly to Tamil Nadu State Board
Class 12 patterns, 5-year public exam archive weighting, and Golden Rule 1 (Teaching Progress Lock).
"""

import copy
import json
import logging
import math
import pathlib
import random
import re
import time
from typing import Any, Dict, List, Optional, Set, Tuple

import uuid
from backend.config import settings
from backend.database import db
from backend.services.llm_client import llm_client
from backend.prompts.paper_prompts import (
    MARKING_SCHEME_PROMPT,
    SYSTEM_PROMPT,
)

logger = logging.getLogger("examiq.paper_generator")

BAMINI_CHARS = set("ªÌ©ØÖ®÷ø£§•‰²³¸¹¾¿ÄÅÊËÐÑâáêëìíîï¯õ›¨ÁßÔöµ")

_BAMINI_UNAMBIGUOUS_RE = re.compile(
    r"[ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿŸ"
    r"¨ª®£¥¦§©º»¾¿´•‰‹›]"
)
_BAMINI_CONTEXT_RE = re.compile(
    r"[A-Za-z][÷µ°]|[÷µ][A-Za-z]"
)
_NUMBER_UNIT_RE = re.compile(
    r"(\d+(?:\.\d+)?\s*(?:minutes?|mins?|seconds?|secs?|hours?|hrs?|days?|years?|cm|mm|km|kg|mg|gm|g|m|s|K|J|V|A|W|Hz|Pa|mol|eV|nm|pm|%))",
    flags=re.IGNORECASE,
)


def _is_bamini_garbled(text: Any) -> bool:
    """Detect legacy Bamini/Vanavil-encoded Tamil text masquerading as ASCII/Latin-1."""
    if not text:
        return False
    s = str(text).strip()
    if not s:
        return False
    # Proper Unicode Tamil is never Bamini garbage
    tamil_unicode = sum(1 for c in s if "\u0b80" <= c <= "\u0bff")
    if tamil_unicode >= 2:
        return False
    if _BAMINI_UNAMBIGUOUS_RE.search(s):
        return True
    if _BAMINI_CONTEXT_RE.search(s):
        return True
    return False


def _is_usable_english_stem(text: Any) -> bool:
    """Reject degenerate MCQ stems made only of repeated option tokens (e.g. 'sp sp2 sp3 sp3d sp')."""
    if not text:
        return False
    s = str(text).strip()
    if len(s) < 18 or _is_bamini_garbled(s):
        return False
    # Must contain at least one word of 3+ letters (skip pure symbol/formula fragments)
    words = re.findall(r"[A-Za-z]{3,}", s)
    if len(words) < 3:
        return False
    return True


def _extract_tail_options(tail: str) -> List[str]:
    """Try to split an unlabelled option tail (e.g. '35 minutes 20 minutes 75 minutes 30 minutes') into 4 clean options."""
    cleaned = (tail or "").strip()
    if not cleaned:
        return []
    # Pattern 1: 4 repeated <number> <unit> entries (e.g. '35 minutes 20 minutes 75 minutes 30 minutes')
    num_units = [m.group(1).strip() for m in _NUMBER_UNIT_RE.finditer(cleaned)]
    if len(num_units) == 4:
        reconstructed = " ".join(num_units).lower()
        if re.sub(r"\s+", " ", cleaned.lower()) == re.sub(r"\s+", " ", reconstructed):
            return num_units
    # Pattern 2: exactly 4 single-token options (e.g. '4-nitrophenol 2-nitrophenol 3-nitrophenol 4-chlorophenol')
    tokens = cleaned.split()
    if len(tokens) == 4 and all(not _is_bamini_garbled(tok) for tok in tokens):
        return tokens
    return []


def clean_question_text(text: str) -> str:
    """
    Cleans unwanted marks arithmetic formulas, section notes, instructions,
    paper code series tags, and Bamini legacy font noise from question texts.
    Prevents formulas like '1x10 -10', '10x3=30', '5x5=25', '7x2=14', etc. from leaking into exam questions.
    """
    if not text:
        return ""
    t = "".join(
        ch for ch in str(text)
        if ch in ("\t", "\n", "\r") or (ord(ch) >= 0x20 and ord(ch) not in (0xFFFE, 0xFFFF))
    )

    # Remove leaked part/section headers: 'PART - I', 'Part II', 'SECTION - A'
    t = re.sub(r"\b(PART|SECTION)\s*[-–—:]\s*[IVXABCD0-9]+(\s*\(.*?\))?", "", t, flags=re.IGNORECASE)

    # Remove leaked section instructions e.g. Note : Answer all... or Answer any six...
    t = re.sub(r"Note\s*:\s*(\([iIvVxX0-9]+\)\s*)?Answer\s+(all|any).*?(?=(\n|$))", "", t, flags=re.IGNORECASE)
    t = re.sub(r"Answer\s+(all|any\s+\w+)\s+questions\b.*?(?=(\n|$))", "", t, flags=re.IGNORECASE)
    t = re.sub(r"Question\s+No\.?\s*\d+\s+is\s+compulsory\.?", "", t, flags=re.IGNORECASE)
    t = re.sub(r"Choose\s+the\s+most\s+appropriate\s+answer.*?(?=(\n|$))", "", t, flags=re.IGNORECASE)

    # Remove leaked end-of-paper markers like '- o O o -', '-oOo-', 'o O o'
    t = re.sub(r"\s*[-–—]*\s*\bo\s+O\s+o\b\s*[-–—]*\s*", " ", t)
    t = re.sub(r"\s*[-–—]+\s*oOo\s*[-–—]+\s*", " ", t, flags=re.IGNORECASE)

    # Remove Bamini 'OR' marker tokens like 'AÀ»x', 'AÀ-»-x-'
    t = re.sub(r"\bAÀ[-–—]?»[-–—]?x[-–—]?\s*", "", t)

    # Remove marks arithmetic formulas: 10x3=30, 1x10 -10, 1x10=10, 5x5=25, 7x2=14, 6x2=12, 10x1=10, 7x3=21, 7x5=35
    t = re.sub(r"\b\d+\s*[xX*×]\s*\d+\s*[-=–—]\s*\d+\b", "", t)
    # Remove stray trailing marks like -10, =10, [10], (10) at end of string
    t = re.sub(r"\s*[-=–—]\s*\d+\s*$", "", t)
    # Remove stray trailing [X Marks] or [X M]
    t = re.sub(r"\s*\[\s*\d+\s*(Marks?|M)\s*\]\s*$", "", t, flags=re.IGNORECASE)

    # If starts with Bamini/legacy Tamil colon English e.g. 'PnUS ... : Income and Expenditure...'
    m = re.match(r"^(?:[^\u0b80-\u0bff]*[ªÌ©ØÖ®÷ø£`§•‰²³¸¹¾¿ÄÅÊËÐÑâáêëìíîï¯õ›¨ÁßÔöµÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿŸ»]+[^\u0b80-\u0bff]*)\s*:\s*([A-Z].*)", t)
    if m:
        candidate = m.group(1).strip()
        if len(candidate) > 10 and any(c.isascii() and c.isalpha() for c in candidate):
            t = candidate

    # Remove leading Bamini legacy garbage
    parts = t.split()
    first_clean = 0
    for i, w in enumerate(parts):
        if _is_bamini_garbled(w) or any(c in BAMINI_CHARS for c in w):
            first_clean = i + 1
        elif first_clean > 0 and len(w) <= 2 and not w.isalpha():
            first_clean = i + 1
        else:
            break
    if 0 < first_clean < len(parts):
        rem = " ".join(parts[first_clean:])
        if len(rem) > 10 and any(c.isascii() and c.isalpha() for c in rem):
            t = rem

    t = re.sub(r"^[:\s\-\–]+", "", t)
    t = re.sub(r"\s*\.\s*\.", ".", t)
    t = re.sub(r"\s{2,}", " ", t).strip()
    return t


def clean_english_question_text(text: Any) -> str:
    """Clean English question text and strip any embedded legacy Bamini tokens anywhere in the string."""
    t = clean_question_text(text or "")
    if not t:
        return ""
    tokens = t.split()
    cleaned_tokens = [tok for tok in tokens if not _is_bamini_garbled(tok)]
    if cleaned_tokens and any(c.isascii() and c.isalpha() for c in " ".join(cleaned_tokens)):
        t = " ".join(cleaned_tokens)
    t = re.sub(r"\s{2,}", " ", t).strip()
    t = re.sub(r"^[:\s\-\–]+", "", t)
    return t


def clean_option_text(opt: Any) -> str:
    """Cleans an MCQ option without stripping single-letter option values like A, B, C, D."""
    if opt is None:
        return ""
    s = "".join(
        ch for ch in str(opt)
        if ch in ("\t", "\n", "\r") or (ord(ch) >= 0x20 and ord(ch) not in (0xFFFE, 0xFFFF))
    ).strip()
    if not s:
        return ""
    if len(s) <= 3 and s.isalnum():
        return s
    return clean_question_text(s) or s


def normalize_mcq_content(text: Any, options: Any) -> Tuple[str, List[str]]:
    """Separates unlabelled choices that leaked into MCQ text and strips Bamini-garbled options."""
    clean_text = clean_question_text(text)
    raw_clean_options = [
        clean_option_text(option)
        for option in (options if isinstance(options, list) else [])
        if clean_option_text(option)
    ]
    clean_options = [opt for opt in raw_clean_options if not _is_bamini_garbled(opt)]
    had_bamini_options = len(clean_options) < len(raw_clean_options)

    question_end = max(clean_text.rfind("?"), clean_text.rfind("？"))
    colon_end = clean_text.rfind(":")
    split_pos = question_end if question_end >= 0 else colon_end

    # If all extracted options were Bamini garbage, try recovering clean English options from the tail
    if not clean_options and had_bamini_options and split_pos >= 15:
        recovered = _extract_tail_options(clean_text[split_pos + 1:])
        if recovered:
            clean_options = recovered
            clean_text = clean_text[:split_pos + 1].rstrip()
    elif question_end >= 0 and clean_options and all(len(option.split()) == 1 for option in clean_options):
        trailing_options = clean_text[question_end + 1:].split()
        expected = [option.casefold() for option in clean_options]
        if (
            len(trailing_options) in (len(expected), len(expected) + 1)
            and [option.casefold() for option in trailing_options[:len(expected)]] == expected
        ):
            clean_options.extend(trailing_options[len(expected):])
            clean_text = clean_text[:question_end + 1].rstrip()

    leaked_leading_option = re.match(
        r"^(\S+)\s+(?=(?:which|what|who|whom|whose|where|when|why|how)\b)",
        clean_text,
        flags=re.IGNORECASE,
    )
    if (
        leaked_leading_option
        and leaked_leading_option.group(1).casefold()
        in {option.casefold() for option in clean_options}
    ):
        clean_text = clean_text[leaked_leading_option.end(1):].lstrip()

    return clean_text, clean_options


DATA_DIR = pathlib.Path(__file__).parent.parent / "data"
QUESTIONS_FILE = DATA_DIR / "qp_questions.json"
BLUEPRINTS_FILE = DATA_DIR / "blueprints.json"

_QUESTIONS_CACHE: Optional[List[Dict[str, Any]]] = None
_BLUEPRINTS_CACHE: Optional[Dict[str, Any]] = None


def load_questions_dataset() -> List[Dict[str, Any]]:
    """Loads all extracted past-paper questions from disk with in-memory caching."""
    global _QUESTIONS_CACHE
    if _QUESTIONS_CACHE is not None:
        return _QUESTIONS_CACHE

    if not QUESTIONS_FILE.exists():
        logger.warning(f"Questions dataset {QUESTIONS_FILE} does not exist.")
        return []

    with open(QUESTIONS_FILE, "r", encoding="utf-8") as f:
        _QUESTIONS_CACHE = json.load(f)
    return _QUESTIONS_CACHE


def load_blueprints() -> Dict[str, Any]:
    """Loads blueprint configurations from disk."""
    global _BLUEPRINTS_CACHE
    if _BLUEPRINTS_CACHE is not None:
        return _BLUEPRINTS_CACHE

    if not BLUEPRINTS_FILE.exists():
        logger.warning(f"Blueprints file {BLUEPRINTS_FILE} does not exist.")
        return {}

    with open(BLUEPRINTS_FILE, "r", encoding="utf-8") as f:
        _BLUEPRINTS_CACHE = json.load(f)
    return _BLUEPRINTS_CACHE


def get_subject_blueprint(subject: str, total_marks: int) -> Dict[str, Any]:
    """
    Returns the scaled blueprint matching the subject and requested total marks.
    Enforces that sum of answerable marks EXACTLY equals total_marks.
    """
    blueprints = load_blueprints()
    
    # Subject normalization
    matched_sub = "Physics"
    for s in blueprints.keys():
        if not s.startswith("_") and (s.lower() in subject.lower() or subject.lower() in s.lower()):
            matched_sub = s
            break

    base_bp = copy.deepcopy(blueprints.get(matched_sub, blueprints.get("Physics", {})))
    parts = base_bp.get("parts", [])
    
    # Scaling algorithm for non-standard or standard target total_marks
    base_total = base_bp.get("totalMarks", 70)
    
    if total_marks == base_total:
        # Standard full paper
        scaled_parts = parts
    elif total_marks == 50:
        # 50-mark Mid-Term / Revision paper pattern
        # Part I: 10 Qs (1M each, answer 10) = 10M
        # Part II: 6 Qs (2M each, answer 4) = 8M
        # Part III: 6 Qs (3M each, answer 4) = 12M
        # Part IV: 4 Qs (5M each, answer 4, Either-or) = 20M
        # Sum = 10 + 8 + 12 + 20 = 50M
        scaled_parts = [
            {
                "name": "Part I",
                "nameTamil": "பகுதி I",
                "marks_per_question": 1,
                "total_questions": 10,
                "answer_count": 10,
                "instructions_en": "Answer ALL questions. Choose the correct answer.",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும்.",
                "question_type": "MCQ",
                "section_marks": 10,
            },
            {
                "name": "Part II",
                "nameTamil": "பகுதி II",
                "marks_per_question": 2,
                "total_questions": 6,
                "answer_count": 4,
                "instructions_en": "Answer any FOUR questions. Question No. 16 is compulsory.",
                "instructions_ta": "ஏதேனும் நான்கு வினாக்களுக்கு விடையளிக்கவும். வினா எண் 16 கட்டாயம்.",
                "question_type": "Short",
                "section_marks": 8,
                "has_compulsory": True,
                "compulsory_question_index": 5,
            },
            {
                "name": "Part III",
                "nameTamil": "பகுதி III",
                "marks_per_question": 3,
                "total_questions": 6,
                "answer_count": 4,
                "instructions_en": "Answer any FOUR questions. Question No. 22 is compulsory.",
                "instructions_ta": "ஏதேனும் நான்கு வினாக்களுக்கு விடையளிக்கவும். வினா எண் 22 கட்டாயம்.",
                "question_type": "Brief",
                "section_marks": 12,
                "has_compulsory": True,
                "compulsory_question_index": 5,
            },
            {
                "name": "Part IV",
                "nameTamil": "பகுதி IV",
                "marks_per_question": 5,
                "total_questions": 4,
                "answer_count": 4,
                "instructions_en": "Answer ALL questions, choosing either (a) or (b).",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும் (அ) அல்லது (ஆ).",
                "question_type": "Either-or",
                "section_marks": 20,
                "is_either_or": True,
            },
        ]
    elif total_marks == 100:
        # 100-mark Comprehensive paper pattern
        # Part I: 20 Qs (1M each, answer 20) = 20M
        # Part II: 10 Qs (2M each, answer 8) = 16M
        # Part III: 10 Qs (3M each, answer 8) = 24M
        # Part IV: 8 Qs (5M each, answer 8, Either-or) = 40M
        # Sum = 20 + 16 + 24 + 40 = 100M
        scaled_parts = [
            {
                "name": "Part I",
                "nameTamil": "பகுதி I",
                "marks_per_question": 1,
                "total_questions": 20,
                "answer_count": 20,
                "instructions_en": "Answer ALL questions. Choose the correct answer.",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும்.",
                "question_type": "MCQ",
                "section_marks": 20,
            },
            {
                "name": "Part II",
                "nameTamil": "பகுதி II",
                "marks_per_question": 2,
                "total_questions": 12,
                "answer_count": 8,
                "instructions_en": "Answer any EIGHT questions. Question No. 32 is compulsory.",
                "instructions_ta": "ஏதேனும் எட்டு வினாக்களுக்கு விடையளிக்கவும். வினா எண் 32 கட்டாயம்.",
                "question_type": "Short",
                "section_marks": 16,
                "has_compulsory": True,
                "compulsory_question_index": 11,
            },
            {
                "name": "Part III",
                "nameTamil": "பகுதி III",
                "marks_per_question": 3,
                "total_questions": 12,
                "answer_count": 8,
                "instructions_en": "Answer any EIGHT questions. Question No. 44 is compulsory.",
                "instructions_ta": "ஏதேனும் எட்டு வினாக்களுக்கு விடையளிக்கவும். வினா எண் 44 கட்டாயம்.",
                "question_type": "Brief",
                "section_marks": 24,
                "has_compulsory": True,
                "compulsory_question_index": 11,
            },
            {
                "name": "Part IV",
                "nameTamil": "பகுதி IV",
                "marks_per_question": 5,
                "total_questions": 8,
                "answer_count": 8,
                "instructions_en": "Answer ALL questions, choosing either (a) or (b).",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும் (அ) அல்லது (ஆ).",
                "question_type": "Either-or",
                "section_marks": 40,
                "is_either_or": True,
            },
        ]
    elif total_marks == 25:
        # 25-mark Unit Test pattern
        # Part I: 5 Qs (1M each, answer 5) = 5M
        # Part II: 4 Qs (2M each, answer 2) = 4M
        # Part III: 3 Qs (3M each, answer 2) = 6M
        # Part IV: 2 Qs (5M each, answer 2, Either-or) = 10M
        # Sum = 5 + 4 + 6 + 10 = 25M
        scaled_parts = [
            {
                "name": "Part I",
                "nameTamil": "பகுதி I",
                "marks_per_question": 1,
                "total_questions": 5,
                "answer_count": 5,
                "instructions_en": "Answer ALL questions.",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும்.",
                "question_type": "MCQ",
                "section_marks": 5,
            },
            {
                "name": "Part II",
                "nameTamil": "பகுதி II",
                "marks_per_question": 2,
                "total_questions": 4,
                "answer_count": 2,
                "instructions_en": "Answer any TWO questions.",
                "instructions_ta": "ஏதேனும் இரண்டு வினாக்களுக்கு விடையளிக்கவும்.",
                "question_type": "Short",
                "section_marks": 4,
            },
            {
                "name": "Part III",
                "nameTamil": "பகுதி III",
                "marks_per_question": 3,
                "total_questions": 3,
                "answer_count": 2,
                "instructions_en": "Answer any TWO questions.",
                "instructions_ta": "ஏதேனும் இரண்டு வினாக்களுக்கு விடையளிக்கவும்.",
                "question_type": "Brief",
                "section_marks": 6,
            },
            {
                "name": "Part IV",
                "nameTamil": "பகுதி IV",
                "marks_per_question": 5,
                "total_questions": 2,
                "answer_count": 2,
                "instructions_en": "Answer ALL questions.",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும்.",
                "question_type": "Either-or",
                "section_marks": 10,
                "is_either_or": True,
            },
        ]
    else:
        if total_marks < 1:
            raise ValueError("totalMarks must be at least 1")
        # Dynamic ratio scaling for arbitrary total_marks
        # Proportions: 1M: 20%, 2M: 16%, 3M: 24%, 5M: 40%
        m1 = round(total_marks * 0.20)
        m2_ans = round((total_marks * 0.16) / 2)
        m3_ans = round((total_marks * 0.24) / 3)
        remaining = total_marks - (m1 + m2_ans * 2 + m3_ans * 3)
        m5_ans = max(0, round(remaining / 5))
        if total_marks >= 15 and m5_ans == 0:
            m5_ans = 1
        current_sum = m1 + m2_ans * 2 + m3_ans * 3 + m5_ans * 5
        diff = total_marks - current_sum
        m1 += diff
        if m1 < 0:
            # Trim higher-mark counts if m1 went negative
            while m1 < 0 and m5_ans > 0:
                m5_ans -= 1
                m1 += 5
            while m1 < 0 and m3_ans > 0:
                m3_ans -= 1
                m1 += 3
            while m1 < 0 and m2_ans > 0:
                m2_ans -= 1
                m1 += 2

        scaled_parts = [
            {
                "name": "Part I",
                "nameTamil": "பகுதி I",
                "marks_per_question": 1,
                "total_questions": m1,
                "answer_count": m1,
                "instructions_en": "Answer ALL questions.",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும்.",
                "question_type": "MCQ",
                "section_marks": m1,
            },
            {
                "name": "Part II",
                "nameTamil": "பகுதி II",
                "marks_per_question": 2,
                "total_questions": max(m2_ans + 2, m2_ans),
                "answer_count": m2_ans,
                "instructions_en": f"Answer any {m2_ans} questions.",
                "instructions_ta": f"ஏதேனும் {m2_ans} வினாக்களுக்கு விடையளிக்கவும்.",
                "question_type": "Short",
                "section_marks": m2_ans * 2,
            },
            {
                "name": "Part III",
                "nameTamil": "பகுதி III",
                "marks_per_question": 3,
                "total_questions": max(m3_ans + 2, m3_ans),
                "answer_count": m3_ans,
                "instructions_en": f"Answer any {m3_ans} questions.",
                "instructions_ta": f"ஏதேனும் {m3_ans} வினாக்களுக்கு விடையளிக்கவும்.",
                "question_type": "Brief",
                "section_marks": m3_ans * 3,
            },
            {
                "name": "Part IV",
                "nameTamil": "பகுதி IV",
                "marks_per_question": 5,
                "total_questions": m5_ans,
                "answer_count": m5_ans,
                "instructions_en": "Answer ALL questions.",
                "instructions_ta": "அனைத்து வினாக்களுக்கும் விடையளிக்கவும்.",
                "question_type": "Either-or",
                "section_marks": m5_ans * 5,
                "is_either_or": True,
            },
        ]

    # Verify that sum of answerable marks EXACTLY equals total_marks
    total_calculated_marks = sum(p["answer_count"] * p["marks_per_question"] for p in scaled_parts)
    if total_calculated_marks != total_marks:
        raise ValueError(
            f"Blueprint marks mismatch: calculated {total_calculated_marks} M, but requested {total_marks} M. "
            f"Blueprint must sum EXACTLY to totalMarks."
        )

    return {
        "subject": matched_sub,
        "totalMarks": total_marks,
        "parts": scaled_parts,
    }


def get_curriculum_progress(subject: str) -> Tuple[List[str], List[str]]:
    """
    Returns (taught_chapters, untaught_chapters) enforcing Rule 1.
    Checks db.syllabus if matching, otherwise uses canonical syllabus partition.
    """
    from backend.services.qp_ingest import SUBJECT_SYLLABUS_MAP

    canonical_chapters = SUBJECT_SYLLABUS_MAP.get(subject, [])
    if not canonical_chapters:
        # Fallback to chapters discovered in dataset
        dataset = load_questions_dataset()
        canonical_chapters = sorted(list(set(q["chapter"] for q in dataset if q.get("subject") == subject)))

    # Check subject-specific syllabus in db.syllabus_by_subject first, then db.syllabus
    db_chaps = db.syllabus_by_subject.get(subject) or db.syllabus
    db_titles = [c.get("title") for c in db_chaps if c.get("title")]

    # Check if db_chaps is relevant to this subject
    overlap = set(c.lower() for c in canonical_chapters).intersection(set(t.lower() for t in db_titles))
    if len(overlap) >= 2:
        taught = [
            c["title"] for c in db_chaps
            if c.get("status") in ("completed", "partially_completed")
        ]
        untaught = [
            c["title"] for c in db_chaps
            if c.get("status") in ("not_started", "in_progress")
        ]
        return taught, untaught

    # By standard HSC academic calendar (Mid-Term / Pre-Board):
    # First ~60-70% of chapters have been taught, remaining are not started yet
    split_idx = max(1, int(len(canonical_chapters) * 0.65))
    taught = canonical_chapters[:split_idx]
    untaught = canonical_chapters[split_idx:]
    return taught, untaught


def _question_text_key(q: Dict[str, Any]) -> str:
    """Normalized prefix key to prevent selecting identical questions under different IDs."""
    txt = clean_question_text(q.get("question_en") or q.get("textEn") or q.get("text_en") or "")
    key = txt[:50].strip().lower()
    return key if len(key) > 10 else ""


def sample_questions_with_constraints(
    pool: List[Dict[str, Any]],
    count: int,
    marks: int,
    years_counter: Dict[int, int],
    max_year_cap: int,
    difficulty_mix: Dict[str, int],
    book_back_ratio: float,
    already_selected_ids: Set[str],
    already_selected_texts: Optional[Set[str]] = None,
    year_marks_counter: Optional[Dict[int, int]] = None,
    max_year_marks: Optional[int] = None,
) -> List[Dict[str, Any]]:
    """
    Weighted sampling satisfying:
    - 5-year distribution (no single year exceeds max_year_cap or max_year_marks)
    - Frequent repeats get higher weight
    - Difficulty mix respected
    - Book-back ratio respected
    - No duplicate questions (by ID or normalized text)
    """
    seen_texts = already_selected_texts if already_selected_texts is not None else set()
    ym_counter = year_marks_counter if year_marks_counter is not None else {}
    candidates = [
        q for q in pool
        if q["marks"] == marks
        and q["id"] not in already_selected_ids
        and (_question_text_key(q) == "" or _question_text_key(q) not in seen_texts)
    ]
    if marks == 1:
        # Strongly prefer MCQs with a real English stem and clean non-Bamini options
        stem_ok = [q for q in candidates if _is_usable_english_stem(q.get("question_en", ""))]
        if len(stem_ok) >= count:
            candidates = stem_ok
        clean_opts_ok = []
        for q in candidates:
            _, norm_opts = normalize_mcq_content(q.get("question_en", ""), q.get("options", []))
            if len(norm_opts) >= 2:
                clean_opts_ok.append(q)
        if len(clean_opts_ok) >= count:
            candidates = clean_opts_ok
        elif clean_opts_ok:
            # Put clean ones ahead by preferring them in pool if strictly needed
            pass
    if not candidates:
        return []

    def is_under_cap(q: Dict[str, Any]) -> bool:
        yr = q.get("year", 2021)
        if years_counter.get(yr, 0) >= max_year_cap:
            return False
        if max_year_marks is not None and (ym_counter.get(yr, 0) + marks) > max_year_marks:
            return False
        return True

    # Sort candidates by suitability weight
    def compute_weight(q: Dict[str, Any]) -> float:
        w = 1.0
        repeat_count = q.get("repeat_count", 1)
        if repeat_count > 1:
            w += repeat_count * 1.5

        yr = q.get("year", 2021)
        current_yr_count = years_counter.get(yr, 0)
        if not is_under_cap(q):
            w *= 0.001
        else:
            w *= (max_year_cap - current_yr_count + 1)
            if max_year_marks:
                rem_ratio = max(0.1, (max_year_marks - ym_counter.get(yr, 0)) / max(1, max_year_marks))
                w *= (1.0 + rem_ratio * 2.0)

        if book_back_ratio > 0.5 and q.get("is_book_back"):
            w *= 1.4
        elif book_back_ratio <= 0.5 and not q.get("is_book_back"):
            w *= 1.3

        if difficulty_mix:
            q_diff = (q.get("difficulty") or "Medium").strip().lower()
            target_pct = difficulty_mix.get(q_diff, 33)
            w *= max(0.2, float(target_pct) / 33.0)

        return max(w, 0.001)

    selected: List[Dict[str, Any]] = []
    available = list(candidates)
    random.shuffle(available)

    # Multi-pass selection to balance years and difficulty
    while len(selected) < count and available:
        under_cap_pool = [q for q in available if is_under_cap(q)]
        pick_pool = under_cap_pool if under_cap_pool else available
        weights = [compute_weight(q) for q in pick_pool]
        chosen = random.choices(pick_pool, weights=weights, k=1)[0]
        selected.append(chosen)
        available.remove(chosen)
        yr = chosen.get("year", 2021)
        years_counter[yr] = years_counter.get(yr, 0) + 1
        ym_counter[yr] = ym_counter.get(yr, 0) + marks
        already_selected_ids.add(chosen["id"])
        tkey = _question_text_key(chosen)
        if tkey:
            seen_texts.add(tkey)
            available = [q for q in available if _question_text_key(q) != tkey]

    return selected


def rule_based_marking_scheme(q: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Generates an accurate step-wise marking scheme aligned with TN DGE evaluation norms."""
    marks = q.get("marks", 1)
    q_type = q.get("question_type", "")
    
    if marks == 1:
        raw_ans = q.get("answer") or ""
        ans = raw_ans if (raw_ans and not _is_bamini_garbled(raw_ans)) else "Correct Option / Identification"
        return [{"step": f"Correct option and answer: {ans}", "marks": 1.0}]
    elif marks == 2:
        return [
            {"step": "Formula / Definition / Basic Law statement", "marks": 1.0},
            {"step": "Substitution / Derivation / Final calculation with unit", "marks": 1.0},
        ]
    elif marks == 3:
        return [
            {"step": "Relevant principle / Law statement / Schematic representation", "marks": 1.0},
            {"step": "Mathematical derivation or stepwise theoretical justification", "marks": 1.0},
            {"step": "Final relation / Solution expression / Result with standard notation", "marks": 1.0},
        ]
    else:  # 5 Marks
        return [
            {"step": "Core Concept / Circuit or System Diagram / Initial governing equations", "marks": 1.5},
            {"step": "Detailed step-by-step derivation / Working principle / Analysis", "marks": 2.0},
            {"step": "Final expression / Deduction / Conclusion and conditions", "marks": 1.5},
        ]


def generate_paper_core(
    subject: str,
    title: str = "Class 12 Higher Secondary Examination",
    class_id: str = "12-A",
    total_marks: int = 50,
    duration_minutes: int = 90,
    language: str = "bilingual",
    taught_topics_only: bool = True,
    enrichment_preview_allowed: bool = False,
    include_public_archive: bool = True,
    book_back_ratio: int = 60,
    difficulty_mix: Optional[Dict[str, int]] = None,
    custom_format: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Synthesizes a complete past-paper based examination conforming to TN HSC standards
    or a user-uploaded PDF/Word question paper format.
    """
    diff_mix = difficulty_mix or {"easy": 30, "medium": 50, "hard": 20}
    book_back_frac = max(0.0, min(1.0, book_back_ratio / 100.0))

    # 1. Load questions dataset
    all_questions = load_questions_dataset()
    subject_questions = [
        q for q in all_questions
        if q.get("subject", "").lower() == subject.lower()
    ]
    if not subject_questions:
        # Fallback search if exact name differs
        subject_questions = [
            q for q in all_questions
            if subject.lower() in q.get("subject", "").lower()
        ]
    if not subject_questions:
        subject_questions = all_questions[:150]  # graceful fallback

    # 2. Rule 1: Teaching Progress Lock enforcement
    taught_chapters, untaught_chapters = get_curriculum_progress(subject)
    
    if taught_topics_only:
        taught_set = {t.lower() for t in taught_chapters}
        eligible_pool = [
            q for q in subject_questions
            if (q.get("chapter") or "").lower() in taught_set
        ]
        if not eligible_pool and not taught_chapters:
            eligible_pool = subject_questions
    else:
        eligible_pool = subject_questions

    excluded_untaught = untaught_chapters if taught_topics_only else []

    # 3. Load uploaded custom format or board blueprint and validate exact marks
    format_used: Dict[str, Any] = {"source": "board_default", "filename": None, "formatId": None}
    custom_header = None
    if custom_format and isinstance(custom_format.get("parts"), list) and custom_format["parts"]:
        parts_def = copy.deepcopy(custom_format["parts"])
        total_marks = int(custom_format.get("totalMarks") or sum(p["answer_count"] * p["marks_per_question"] for p in parts_def))
        duration_minutes = int(custom_format.get("durationMinutes") or duration_minutes)
        custom_header = custom_format.get("customHeader") or None
        format_used = {
            "source": "uploaded",
            "formatId": custom_format.get("formatId"),
            "filename": custom_format.get("filename"),
            "targetRole": custom_format.get("targetRole"),
            "parseMode": custom_format.get("parseMode"),
        }
    else:
        bp = get_subject_blueprint(subject, total_marks)
        parts_def = bp["parts"]

    # 4. 5-Year distribution tracking
    total_q_count = sum(p["total_questions"] for p in parts_def)
    total_printed_marks = sum(p["total_questions"] * p["marks_per_question"] for p in parts_def)
    # No single year exceeds ~35% of total questions or total marks
    max_year_cap = max(3, math.ceil(total_q_count * 0.34))
    max_year_marks = max(5, int(total_printed_marks * 0.34))
    years_counter: Dict[int, int] = {2021: 0, 2022: 0, 2023: 0, 2024: 0, 2025: 0}
    year_marks_counter: Dict[int, int] = {2021: 0, 2022: 0, 2023: 0, 2024: 0, 2025: 0}
    selected_ids: Set[str] = set()
    selected_texts: Set[str] = set()

    sections: List[Dict[str, Any]] = []
    question_counter = 1
    all_marking_schemes: List[Dict[str, Any]] = []

    # Optional enrichment questions (if preview allowed)
    enrichment_used = 0
    max_enrichment = 1 if enrichment_preview_allowed else 0

    for part in parts_def:
        marks = part["marks_per_question"]
        count = part["total_questions"]
        q_type = part.get("question_type", "Short")
        is_either_or = part.get("is_either_or", False)
        has_compulsory = part.get("has_compulsory", False)
        compulsory_idx = part.get("compulsory_question_index", count - 1)

        # Sample questions from eligible pool
        part_questions = sample_questions_with_constraints(
            pool=eligible_pool,
            count=count,
            marks=marks,
            years_counter=years_counter,
            max_year_cap=max_year_cap,
            difficulty_mix=diff_mix,
            book_back_ratio=book_back_frac,
            already_selected_ids=selected_ids,
            already_selected_texts=selected_texts,
            year_marks_counter=year_marks_counter,
            max_year_marks=max_year_marks,
        )

        # Check if we need enrichment preview question from untaught units
        if enrichment_preview_allowed and enrichment_used < max_enrichment and untaught_chapters and marks >= 3:
            untaught_candidates = [
                q for q in subject_questions
                if q.get("chapter") in untaught_chapters
                and q["marks"] == marks
                and q["id"] not in selected_ids
                and (_question_text_key(q) == "" or _question_text_key(q) not in selected_texts)
            ]
            if untaught_candidates and len(part_questions) > 0:
                preview_q = copy.deepcopy(random.choice(untaught_candidates))
                preview_q["preview"] = True
                selected_ids.add(preview_q["id"])
                tkey = _question_text_key(preview_q)
                if tkey:
                    selected_texts.add(tkey)
                part_questions[-1] = preview_q
                enrichment_used += 1

        formatted_questions: List[Dict[str, Any]] = []
        eff_compulsory_idx = min(compulsory_idx, len(part_questions) - 1) if part_questions else -1
        for i, q in enumerate(part_questions):
            q_no = question_counter
            question_counter += 1

            is_comp = has_compulsory and (i == eff_compulsory_idx)
            yr = q.get("year", 2024)
            source_tag = f"past-paper:{yr}" if include_public_archive else "modified"

            # Marking scheme
            rubric = rule_based_marking_scheme(q)
            q_scheme = {
                "question": f"Q{q_no}",
                "scheme": " • ".join(s["step"] for s in rubric),
                "marks": float(marks),
            }
            all_marking_schemes.append(q_scheme)

            clean_en = clean_english_question_text(q.get("question_en", ""))
            clean_ta = clean_question_text(q.get("question_ta", ""))
            if q_type == "MCQ" and marks == 1:
                clean_opts = [clean_option_text(opt) for opt in q.get("options", []) if clean_option_text(opt)]
                clean_en, clean_opts = normalize_mcq_content(clean_en, clean_opts)
            else:
                clean_opts = []

            raw_answer = q.get("answer") or ""
            clean_answer = "" if _is_bamini_garbled(raw_answer) else raw_answer

            formatted_q = {
                "id": q.get("id", f"Q-{q_no}"),
                "no": q_no,
                "number": q_no,
                "marks": marks,
                "textEn": clean_en,
                "text_en": clean_en,
                "textTa": clean_ta,
                "text_ta": clean_ta,
                "type": q_type,
                "question_type": q_type,
                "options": clean_opts,
                "chapter": q.get("chapter", "Core Syllabus"),
                "topic": q.get("topic", "Subject Concepts"),
                "difficulty": q.get("difficulty", "Medium"),
                "source": source_tag,
                "answer": clean_answer,
                "markingScheme": rubric,
                "marking_scheme": rubric,
                "isCompulsory": is_comp,
                "isEitherOr": is_either_or,
                "hasDiagram": q.get("has_diagram", False),
                "preview": q.get("preview", False),
                "needsTeacherReview": True,
            }
            formatted_questions.append(formatted_q)

        sections.append({
            "name": part["name"],
            "nameTamil": part.get("nameTamil", ""),
            "instructions": part["instructions_en"],
            "instructionsEn": part["instructions_en"],
            "instructionsTa": part.get("instructions_ta", ""),
            "totalMarks": part["section_marks"],
            "questionType": f"{q_type} ({marks} Mark{'s' if marks > 1 else ''})",
            "marksPerQuestion": marks,
            "answerCount": part["answer_count"],
            "totalQuestions": part["total_questions"],
            "questions": formatted_questions,
        })

    # 5. Build Comprehensive Coverage Report
    all_selected_flat = [q for sec in sections for q in sec["questions"]]
    
    marks_per_chapter: Dict[str, int] = {}
    marks_per_year: Dict[str, int] = {}
    marks_per_diff: Dict[str, int] = {"Easy": 0, "Medium": 0, "Hard": 0}
    book_back_count = 0

    for q in all_selected_flat:
        chap = q["chapter"]
        m = q["marks"]
        marks_per_chapter[chap] = marks_per_chapter.get(chap, 0) + m
        
        # Source year
        src = q["source"]
        yr_str = src.split(":")[-1] if ":" in src else "2024"
        marks_per_year[yr_str] = marks_per_year.get(yr_str, 0) + m

        # Difficulty
        diff = (q.get("difficulty") or "Medium").capitalize()
        marks_per_diff[diff] = marks_per_diff.get(diff, 0) + m

        # Book-back check from source dataset
        orig_q = next((dq for dq in subject_questions if dq.get("id") == q["id"]), None)
        if orig_q and orig_q.get("is_book_back"):
            book_back_count += 1

    total_actual_marks = sum(sec["totalMarks"] for sec in sections)
    total_q_count_actual = len(all_selected_flat)
    total_printed_marks_actual = max(1, sum(marks_per_year.values()))

    # Calculate year distribution percentages (against printed marks so percentages sum to ~100%)
    percentage_per_year = {
        yr: round((m / total_printed_marks_actual) * 100, 1)
        for yr, m in marks_per_year.items()
    }

    # Verify Year Cap constraint: no year > 35% of marks
    year_cap_ok = all(pct <= 36.0 for pct in percentage_per_year.values())

    coverage_report = {
        "marks_per_chapter": marks_per_chapter,
        "marks_per_year": marks_per_year,
        "percentage_per_year": percentage_per_year,
        "marks_per_difficulty": marks_per_diff,
        "book_back_percentage": round((book_back_count / max(1, total_q_count_actual)) * 100, 1),
        "total_marks": total_actual_marks,
        "total_questions": total_q_count_actual,
        "rule1_compliant": not taught_topics_only or all(
            q.get("chapter") not in untaught_chapters for q in all_selected_flat
        ),
        "year_cap_compliant": year_cap_ok,
    }

    paper_id = f"TN-HSC-PAPER-{uuid.uuid4().hex[:6].upper()}"
    
    return {
        "paperId": paper_id,
        "title": title,
        "customHeader": custom_header,
        "formatUsed": format_used,
        "academicYear": "2026",
        "subject": f"{subject} (வகுப்பு 12)",
        "subjectRaw": subject,
        "totalMarks": total_actual_marks,
        "durationMinutes": duration_minutes,
        "language": language,
        "lockEnforced": taught_topics_only,
        "eligibleChaptersCount": len(taught_chapters),
        "excludedUntaughtTopics": excluded_untaught,
        "sections": sections,
        "stepwiseMarkingScheme": all_marking_schemes,
        "coverage_report": coverage_report,
        "ai_status": "live",
    }


def enrich_paper_with_llm(paper: Dict[str, Any], subject: str) -> Dict[str, Any]:
    """
    Applies LLM refinement:
    - Generates step-wise rubrics for high-mark questions
    - Rewrites sample questions if needed
    - Gracefully falls back to deterministic paper if LLM fails or key absent
    """
    if not settings.GROQ_API_KEY:
        paper["ai_status"] = "fallback"
        return paper

    try:
        # Sample one 3M or 5M question to enrich with AI rubric
        target_q = None
        for sec in paper.get("sections", []):
            for q in sec.get("questions", []):
                if q["marks"] >= 3 and not q.get("preview"):
                    target_q = q
                    break
            if target_q:
                break

        if target_q:
            prompt = MARKING_SCHEME_PROMPT.format(
                subject=subject,
                marks=target_q["marks"],
                question_en=target_q["textEn"],
                question_ta=target_q["textTa"],
            )
            messages = [{"role": "user", "content": prompt}]
            response = llm_client.chat_json(
                messages=messages,
                system_prompt=SYSTEM_PROMPT,
                temperature=0.2,
                max_tokens=600,
            )
            data = (
                response.get("data")
                if isinstance(response, dict) and "data" in response
                else response
            )
            if isinstance(data, dict) and "rubric" in data:
                target_q["markingScheme"] = data["rubric"]
                target_q["marking_scheme"] = data["rubric"]
                if "answer_key" in data:
                    target_q["answer"] = data["answer_key"]
                paper["ai_status"] = "live"
            elif isinstance(response, dict) and response.get("status") == "fallback":
                paper["ai_status"] = "fallback"
    except Exception as e:
        logger.warning(f"Groq LLM enrichment failed gracefully: {e}")
        paper["ai_status"] = "fallback"

    return paper


def generate_exam_paper(
    subject: str,
    title: str = "Class 12 Higher Secondary Examination",
    class_id: str = "12-A",
    total_marks: int = 50,
    duration_minutes: int = 90,
    language: str = "bilingual",
    taught_topics_only: bool = True,
    enrichment_preview_allowed: bool = False,
    include_public_archive: bool = True,
    book_back_ratio: int = 60,
    difficulty_mix: Optional[Dict[str, int]] = None,
    custom_format: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Main entry point for generating a past-paper based exam.
    Always returns valid paper; uses fallback if Groq API key is absent or errors.
    """
    paper = generate_paper_core(
        subject=subject,
        title=title,
        class_id=class_id,
        total_marks=total_marks,
        duration_minutes=duration_minutes,
        language=language,
        taught_topics_only=taught_topics_only,
        enrichment_preview_allowed=enrichment_preview_allowed,
        include_public_archive=include_public_archive,
        book_back_ratio=book_back_ratio,
        difficulty_mix=difficulty_mix,
        custom_format=custom_format,
    )
    
    # Enrich with LLM (safe with automatic fallback)
    paper = enrich_paper_with_llm(paper, subject)
    return paper


def swap_question_in_paper(
    paper: Dict[str, Any],
    current_q_id_or_no: Any,
    reason: str = "Teacher requested variant",
) -> Optional[Dict[str, Any]]:
    """
    Swaps an individual question in an existing paper with another question
    from the dataset matching identical marks, subject, and chapter/type, without duplicates.
    """
    target_q = None
    target_sec = None

    for sec in paper.get("sections", []):
        for q in sec.get("questions", []):
            if str(q.get("no")) == str(current_q_id_or_no) or str(q.get("id")) == str(current_q_id_or_no):
                target_q = q
                target_sec = sec
                break
        if target_q:
            break

    if not target_q:
        return None

    target_text_key = _question_text_key(target_q)

    # Load candidate pool
    all_questions = load_questions_dataset()
    existing_ids = {
        q.get("id")
        for s in paper.get("sections", [])
        for q in s.get("questions", [])
    }
    existing_texts = {
        _question_text_key(q)
        for s in paper.get("sections", [])
        for q in s.get("questions", [])
        if _question_text_key(q)
    }

    sub = paper.get("subjectRaw", "Physics")
    excluded_set = set(paper.get("excludedUntaughtTopics") or [])
    lock_enforced = bool(paper.get("lockEnforced", True))
    candidates = [
        q for q in all_questions
        if q["marks"] == target_q["marks"]
        and q["id"] not in existing_ids
        and (_question_text_key(q) == "" or _question_text_key(q) not in existing_texts)
        and _question_text_key(q) != target_text_key
        and (sub.lower() in q.get("subject", "").lower() or q.get("subject", "").lower() in sub.lower())
        and (not lock_enforced or q.get("chapter") not in excluded_set)
    ]

    if target_q.get("marks") == 1:
        clean_cands = [
            q for q in candidates
            if _is_usable_english_stem(q.get("question_en", ""))
            and len(normalize_mcq_content(q.get("question_en", ""), q.get("options", []))[1]) >= 2
        ]
        if clean_cands:
            candidates = clean_cands

    # Prefer same chapter
    same_chap = [c for c in candidates if c.get("chapter") == target_q.get("chapter")]
    replacement_candidate = random.choice(same_chap) if same_chap else (random.choice(candidates) if candidates else None)

    if not replacement_candidate:
        return None

    rubric = rule_based_marking_scheme(replacement_candidate)
    replacement_text = clean_english_question_text(replacement_candidate.get("question_en", ""))
    if target_q.get("type") == "MCQ" and target_q.get("marks") == 1:
        replacement_options = [
            clean_option_text(opt)
            for opt in replacement_candidate.get("options", [])
            if clean_option_text(opt)
        ]
        replacement_text, replacement_options = normalize_mcq_content(
            replacement_text, replacement_options
        )
    else:
        replacement_options = []

    raw_rep_ans = replacement_candidate.get("answer") or ""
    clean_rep_ans = "" if _is_bamini_garbled(raw_rep_ans) else raw_rep_ans

    replacement = {
        "id": replacement_candidate["id"],
        "no": target_q["no"],
        "number": target_q["number"],
        "marks": target_q["marks"],
        "textEn": replacement_text,
        "text_en": replacement_text,
        "textTa": clean_question_text(replacement_candidate.get("question_ta", "")),
        "text_ta": clean_question_text(replacement_candidate.get("question_ta", "")),
        "type": target_q["type"],
        "question_type": target_q["question_type"],
        "options": replacement_options,
        "chapter": replacement_candidate.get("chapter", target_q["chapter"]),
        "topic": replacement_candidate.get("topic", target_q["topic"]),
        "difficulty": replacement_candidate.get("difficulty", "Medium"),
        "source": f"past-paper:{replacement_candidate.get('year', 2024)}",
        "answer": clean_rep_ans,
        "markingScheme": rubric,
        "marking_scheme": rubric,
        "isCompulsory": target_q.get("isCompulsory", False),
        "isEitherOr": target_q.get("isEitherOr", False),
        "hasDiagram": replacement_candidate.get("has_diagram", False),
        "preview": target_q.get("preview", False),
        "needsTeacherReview": True,
        "_swapped": True,
    }

    # In-place replace in section
    for idx, q in enumerate(target_sec["questions"]):
        if q["no"] == target_q["no"]:
            target_sec["questions"][idx] = replacement
            break

    return replacement
