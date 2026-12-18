"""
JM Vertex ExamIQ - Paper Exporter (PDF and DOCX)
Generates high-fidelity printable examinations and answer keys with embedded
Noto Sans Tamil Unicode typography conforming to TN State Board formatting.
"""

import io
import pathlib
import re
from typing import Any, Dict
from xml.sax.saxutils import escape as xml_escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

from backend.services.paper_generator import clean_english_question_text, clean_question_text

DATA_DIR = pathlib.Path(__file__).parent.parent / "data"
FONT_PATH = DATA_DIR / "NotoSansTamil-Regular.ttf"

_FONT_REGISTERED = False


def _register_tamil_font():
    """Registers the required Noto Sans Tamil font with ReportLab."""
    global _FONT_REGISTERED
    if _FONT_REGISTERED:
        return

    if not FONT_PATH.is_file():
        raise FileNotFoundError(f"Required Tamil PDF font is missing: {FONT_PATH}")
    pdfmetrics.registerFont(TTFont("NotoSansTamil", str(FONT_PATH)))
    _FONT_REGISTERED = True


def _pdf_safe(text: Any) -> str:
    """Escapes Paragraph markup and uses the Tamil font only for Tamil text."""
    if text is None:
        return ""
    cleaned = _strip_xml_ctrl(str(text))
    escaped = xml_escape(cleaned)
    if _FONT_REGISTERED:
        escaped = re.sub(
            r"([\u0b80-\u0bff]+)",
            r'<font name="NotoSansTamil">\1</font>',
            escaped,
        )
    return escaped.replace("\n", "<br/>")


def _strip_xml_ctrl(text: Any) -> str:
    """Removes NULL bytes, surrogates, and non-XML control characters (preserving tabs/newlines)."""
    if text is None:
        return ""
    return "".join(
        ch for ch in str(text)
        if ch in ("\t", "\n", "\r")
        or (0x20 <= ord(ch) <= 0xD7FF)
        or (0xE000 <= ord(ch) <= 0xFFFD)
    )


def _docx_safe(text: Any) -> str:
    """Sanitizes text so python-docx/lxml never fails on control characters."""
    return _strip_xml_ctrl(text)


def export_paper_to_pdf(paper: Dict[str, Any], include_answers: bool = False) -> bytes:
    """
    Renders question paper or complete answer key to PDF.
    Returns bytes of the compiled PDF.
    """
    _register_tamil_font()
    font_name = "Helvetica"

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36,
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "ExamTitle",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=13,
        leading=16,
        alignment=1,  # Centered
        textColor=colors.HexColor("#0f172a"),
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "ExamSubtitle",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=11,
        leading=14,
        alignment=1,
        textColor=colors.HexColor("#1e293b"),
        spaceAfter=6,
    )
    meta_style = ParagraphStyle(
        "ExamMeta",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#334155"),
    )
    sec_heading_style = ParagraphStyle(
        "SecHeading",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=10.5,
        leading=14,
        alignment=1,  # Centered
        textColor=colors.HexColor("#0f172a"),
        spaceBefore=10,
        spaceAfter=4,
    )
    instr_style = ParagraphStyle(
        "SecInstr",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=8.5,
        leading=11,
        alignment=1,  # Centered
        textColor=colors.HexColor("#475569"),
        spaceAfter=6,
    )
    q_en_style = ParagraphStyle(
        "QEn",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#0f172a"),
        spaceAfter=2,
    )
    q_ta_style = ParagraphStyle(
        "QTa",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor("#1e293b"),
        leftIndent=16,
        spaceAfter=4,
    )
    opt_style = ParagraphStyle(
        "QOpt",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=8,
        leading=11,
        textColor=colors.HexColor("#334155"),
        leftIndent=8,
    )
    ans_style = ParagraphStyle(
        "QAns",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=8,
        leading=11,
        textColor=colors.HexColor("#047857"),
        leftIndent=16,
        spaceAfter=4,
    )

    story = []

    # Header
    doc_type = "OFFICIAL ANSWER KEY & STEP-WISE MARKING SCHEME" if include_answers else "HIGHER SECONDARY EXAMINATION (CLASS 12)"
    top_banner = paper.get("customHeader") or "GOVERNMENT OF TAMIL NADU — DIRECTORATE OF GOVERNMENT EXAMINATIONS"
    story.append(Paragraph(_pdf_safe(top_banner), meta_style))
    story.append(Paragraph(f"<b>{_pdf_safe(paper.get('title', 'Class 12 Examination'))}</b>", title_style))
    story.append(Paragraph(f"<b>{_pdf_safe(paper.get('subject', 'Subject'))}</b> — {doc_type}", subtitle_style))

    paper_lang = (paper.get("language") or "bilingual").lower()

    # Meta Table: Time & Max Marks
    meta_data = [
        [
            Paragraph(f"<b>Time Allowed:</b> {_pdf_safe(paper.get('durationMinutes', 90))} Minutes", meta_style),
            Paragraph(f"<b>Maximum Marks:</b> {_pdf_safe(paper.get('totalMarks', 50))}", ParagraphStyle("RightMeta", parent=meta_style, alignment=2)),
        ]
    ]
    t = Table(meta_data, colWidths=[260, 260])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
    ]))
    story.append(t)
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#94a3b8"), spaceAfter=8, spaceBefore=4))

    # Sections & Questions
    for sec in (paper.get("sections") or []):
        story.append(Paragraph(f"<b>{_pdf_safe(sec.get('name', 'Part'))} ({_pdf_safe(sec.get('nameTamil', ''))}) — [{_pdf_safe(sec.get('totalMarks', ''))} Marks]</b>", sec_heading_style))
        if sec.get("instructions"):
            story.append(Paragraph(f"<i>{_pdf_safe(sec.get('instructions'))}</i>", instr_style))

        for q in (sec.get("questions") or []):
            q_no = q.get("no", "")
            raw_marks = q.get("marks", 1)
            try:
                marks = int(raw_marks) if float(raw_marks).is_integer() else float(raw_marks)
            except (TypeError, ValueError):
                marks = 1
            comp_tag = " (Compulsory)" if q.get("isCompulsory") else ""
            either_tag = " (Either/Or)" if q.get("isEitherOr") else ""
            clean_en = clean_english_question_text(q.get("textEn", "") or "")
            clean_ta = clean_question_text(q.get("textTa", "") or "")
            primary_text = clean_ta if (paper_lang == "ta" and clean_ta) else clean_en
            show_ta_sub = (paper_lang == "bilingual") and bool(clean_ta)

            # Two-column layout for question: Number + Text on left (445pt), Marks on right (75pt)
            q_table_data = [
                [
                    Paragraph(f"<b>{_pdf_safe(q_no)}.</b> {_pdf_safe(primary_text)}", q_ta_style if (paper_lang == "ta" and clean_ta) else q_en_style),
                    Paragraph(f"<b>[{marks} Mark{'s' if marks > 1 else ''}]{comp_tag}{either_tag}</b>", ParagraphStyle("QMarksRight", parent=q_en_style, alignment=2, textColor=colors.HexColor("#475569")))
                ]
            ]
            t_q = Table(q_table_data, colWidths=[445, 75])
            t_q.setStyle(TableStyle([
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                ("TOPPADDING", (0, 0), (-1, -1), 1),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ]))
            story.append(t_q)

            # Tamil Text indented
            if show_ta_sub:
                story.append(Paragraph(_pdf_safe(clean_ta), q_ta_style))

            # Options for MCQ only (2-column balanced table)
            opts = (
                [clean_question_text(o) for o in (q.get("options") or []) if clean_question_text(o)]
                if marks == 1
                else []
            )
            if opts:
                table_data = []
                for i in range(0, len(opts), 2):
                    lbl1 = chr(97 + (i % 26))
                    lbl2 = chr(97 + ((i + 1) % 26))
                    c1 = Paragraph(f"({lbl1}) {_pdf_safe(opts[i])}", opt_style)
                    c2 = Paragraph(f"({lbl2}) {_pdf_safe(opts[i+1])}", opt_style) if i + 1 < len(opts) else Paragraph("", opt_style)
                    table_data.append([c1, c2])
                t_opts = Table(table_data, colWidths=[255, 255])
                t_opts.setStyle(TableStyle([
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                    ("TOPPADDING", (0, 0), (-1, -1), 1),
                    ("LEFTPADDING", (0, 0), (-1, -1), 14),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ]))
                story.append(t_opts)

            # Answer & Rubric if include_answers
            if include_answers:
                answer = str(q.get("answer") or "").strip() or "Pending verification"
                ans_str = f"<b>Answer:</b> {_pdf_safe(answer)}"
                story.append(Paragraph(ans_str, ans_style))
                scheme = q.get("markingScheme") or q.get("marking_scheme") or []
                if scheme:
                    for s in scheme:
                        if isinstance(s, dict):
                            step_txt = f"• {_pdf_safe(s.get('step', ''))} <i>[{_pdf_safe(s.get('marks', ''))} M]</i>"
                        else:
                            step_txt = f"• {_pdf_safe(s)}"
                        story.append(Paragraph(step_txt, opt_style))

            story.append(Spacer(1, 4))

        story.append(Spacer(1, 6))

    doc.build(story)
    return buffer.getvalue()


def export_paper_to_docx(paper: Dict[str, Any], include_answers: bool = False) -> bytes:
    """
    Renders question paper or complete answer key to DOCX (Microsoft Word).
    Returns bytes of the compiled DOCX document.
    """
    doc = docx.Document()

    # Document Header
    p_gov = doc.add_paragraph()
    p_gov.alignment = WD_ALIGN_PARAGRAPH.CENTER
    top_banner = paper.get("customHeader") or "GOVERNMENT OF TAMIL NADU — DIRECTORATE OF GOVERNMENT EXAMINATIONS"
    r_gov = p_gov.add_run(_docx_safe(f"{top_banner}\n"))
    r_gov.font.size = Pt(9)
    r_gov.font.color.rgb = RGBColor(100, 116, 139)
    paper_lang = (paper.get("language") or "bilingual").lower()

    doc_type = "OFFICIAL ANSWER KEY & STEP-WISE MARKING SCHEME" if include_answers else "HIGHER SECONDARY EXAMINATION (CLASS 12)"
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_title = p_title.add_run(_docx_safe(f"{paper.get('title', 'Class 12 Examination')}\n"))
    r_title.bold = True
    r_title.font.size = Pt(14)
    r_title.font.color.rgb = RGBColor(15, 23, 42)

    r_sub = p_title.add_run(_docx_safe(f"{paper.get('subject', 'Subject')} — {doc_type}"))
    r_sub.font.size = Pt(11)
    r_sub.bold = True
    r_sub.font.color.rgb = RGBColor(30, 41, 59)

    # Meta Table: Duration & Marks
    meta_table = doc.add_table(rows=1, cols=2)
    meta_table.autofit = True
    cell_left = meta_table.cell(0, 0)
    cell_right = meta_table.cell(0, 1)

    p_l = cell_left.paragraphs[0]
    p_l.add_run(_docx_safe(f"Time Allowed: {paper.get('durationMinutes', 90)} Minutes")).bold = True
    p_l.runs[0].font.size = Pt(9.5)

    p_r = cell_right.paragraphs[0]
    p_r.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_r.add_run(_docx_safe(f"Maximum Marks: {paper.get('totalMarks', 50)}")).bold = True
    p_r.runs[0].font.size = Pt(9.5)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # Sections & Questions
    for sec in (paper.get("sections") or []):
        p_sec = doc.add_paragraph()
        p_sec.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_sec.paragraph_format.space_before = Pt(12)
        p_sec.paragraph_format.space_after = Pt(2)
        r_sec = p_sec.add_run(_docx_safe(f"{sec.get('name', 'Part')} ({sec.get('nameTamil', '')}) — [{sec.get('totalMarks', '')} Marks]"))
        r_sec.bold = True
        r_sec.font.size = Pt(11)
        r_sec.font.color.rgb = RGBColor(30, 41, 59)

        if sec.get("instructions"):
            p_ins = doc.add_paragraph()
            p_ins.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_ins.paragraph_format.space_after = Pt(6)
            r_ins = p_ins.add_run(_docx_safe(sec.get("instructions")))
            r_ins.italic = True
            r_ins.font.size = Pt(9)
            r_ins.font.color.rgb = RGBColor(100, 116, 139)

        for q in (sec.get("questions") or []):
            q_no = q.get("no", "")
            raw_marks = q.get("marks", 1)
            try:
                marks = int(raw_marks) if float(raw_marks).is_integer() else float(raw_marks)
            except (TypeError, ValueError):
                marks = 1
            comp_tag = " (Compulsory)" if q.get("isCompulsory") else ""
            either_tag = " (Either/Or)" if q.get("isEitherOr") else ""
            clean_en = _docx_safe(clean_english_question_text(q.get("textEn", "") or ""))
            clean_ta = _docx_safe(clean_question_text(q.get("textTa", "") or ""))
            primary_text = clean_ta if (paper_lang == "ta" and clean_ta) else clean_en
            show_ta_sub = (paper_lang == "bilingual") and bool(clean_ta)

            # Two-column table for question text and right-aligned marks
            q_table = doc.add_table(rows=1, cols=2)
            q_table.autofit = False
            q_table.columns[0].width = Inches(5.6)
            q_table.columns[1].width = Inches(1.2)

            cell_q = q_table.cell(0, 0)
            cell_m = q_table.cell(0, 1)

            p_q = cell_q.paragraphs[0]
            p_q.paragraph_format.space_before = Pt(3)
            p_q.paragraph_format.space_after = Pt(1)
            r_no = p_q.add_run(_docx_safe(f"{q_no}. "))
            r_no.bold = True
            r_no.font.size = Pt(10)
            r_en = p_q.add_run(primary_text)
            r_en.font.size = Pt(10)

            p_m = cell_m.paragraphs[0]
            p_m.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            p_m.paragraph_format.space_before = Pt(3)
            p_m.paragraph_format.space_after = Pt(1)
            r_m = p_m.add_run(_docx_safe(f"[{marks} Mark{'s' if marks > 1 else ''}]{comp_tag}{either_tag}"))
            r_m.bold = True
            r_m.font.size = Pt(9.5)
            r_m.font.color.rgb = RGBColor(71, 85, 105)

            if show_ta_sub:
                p_ta = doc.add_paragraph()
                p_ta.paragraph_format.space_after = Pt(3)
                p_ta.paragraph_format.left_indent = Inches(0.25)
                r_ta = p_ta.add_run(clean_ta)
                r_ta.font.size = Pt(9.5)
                r_ta.font.color.rgb = RGBColor(30, 41, 59)

            opts = (
                [_docx_safe(clean_question_text(o)) for o in (q.get("options") or []) if clean_question_text(o)]
                if marks == 1
                else []
            )
            if opts:
                opts_table = doc.add_table(rows=(len(opts) + 1) // 2, cols=2)
                opts_table.autofit = False
                opts_table.columns[0].width = Inches(3.4)
                opts_table.columns[1].width = Inches(3.4)
                for i, opt in enumerate(opts):
                    r_idx = i // 2
                    c_idx = i % 2
                    p_opt = opts_table.cell(r_idx, c_idx).paragraphs[0]
                    p_opt.paragraph_format.left_indent = Inches(0.25)
                    p_opt.paragraph_format.space_after = Pt(2)
                    r_o = p_opt.add_run(_docx_safe(f"({chr(97 + (i % 26))}) {opt}"))
                    r_o.font.size = Pt(9)

            if include_answers:
                p_ans = doc.add_paragraph()
                p_ans.paragraph_format.left_indent = Inches(0.3)
                p_ans.paragraph_format.space_after = Pt(4)
                answer = str(q.get("answer") or "").strip() or "Pending verification"
                r_a = p_ans.add_run(_docx_safe(f"Answer: {answer}\n"))
                r_a.bold = True
                r_a.font.size = Pt(9)
                r_a.font.color.rgb = RGBColor(4, 120, 87)

                scheme = q.get("markingScheme") or q.get("marking_scheme") or []
                for s in scheme:
                    if isinstance(s, dict):
                        step_line = f"  • {s.get('step', '')} [{s.get('marks', '')} M]\n"
                    else:
                        step_line = f"  • {s}\n"
                    r_s = p_ans.add_run(_docx_safe(step_line))
                    r_s.italic = True
                    r_s.font.size = Pt(8.5)
                    r_s.font.color.rgb = RGBColor(71, 85, 105)

    buffer = io.BytesIO()
    doc.save(buffer)
    return buffer.getvalue()
