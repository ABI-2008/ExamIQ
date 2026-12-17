"""
AI Remedial Learning & Micro-Drill Router
"""

import uuid
from typing import Optional
from fastapi import APIRouter, Header
from backend.database import db
from backend.models import RemedialGenerateRequest
from backend.routers.deps import require_caller, require_subject_access

router = APIRouter(prefix="/remedial", tags=["Student Learning DNA & Remedial"])


SUBJECT_REMEDIAL_TEMPLATES = {
    "Tamil": {
        "formula": "புணர்ச்சி & இலக்கண விதி: நிலைமொழி ஈறு + வருமொழி முதல்",
        "explanationEn": "Break compound Tamil words into Nilaimozhi and Varumozhi before identifying Sandhi (உயிரீறு / மெய்யீறு), and cite the exact Nannool rule with a literary example.",
        "explanationTa": "சொற்களை நிலைமொழி + வருமொழி எனப் பிரித்து, உயிரீறு / மெய்யீறு புணர்ச்சி விதியையும் நன்னூல் சான்றையும் தெளிவாகக் குறிப்பிடுக.",
        "questions": [
            {"id": "Q-REM-TAM-1", "textEn": "Split and explain the Sandhi rule for 'தமிழமுது'.", "textTa": "'தமிழமுது' என்ற சொல்லைப் பிரித்துப் புணர்ச்சி விதி தருக.", "marks": 2, "answer": "தமிழ் + அமுது ('உடல்மேல் உயிர்வந்து ஒன்றுவது இயல்பே' — ழ் + அ = ழ)"},
            {"id": "Q-REM-TAM-2", "textEn": "Give grammatical notes for 'செம்பரிதி' and 'நடந்த'.", "textTa": "'செம்பரிதி', 'நடந்த' ஆகிய சொற்களுக்கு இலக்கணக் குறிப்பு தருக.", "marks": 3, "answer": "செம்பரிதி — பண்புத்தொகை; நடந்த — பெயரெச்சம்."},
        ],
    },
    "English": {
        "formula": "Voice / Conditionals Rule: Object -> Subject + Aux + V3 + by Agent",
        "explanationEn": "Identify the tense of the main verb first, verify subject-verb agreement with the new grammatical subject, and keep the original time marker intact.",
        "explanationTa": "முதலில் வினைச்சொல்லின் காலத்தை (Tense) கண்டறிந்து, புதிய எழுவாய்க்கு ஏற்ப துணை வினைச்சொல்லைப் பொருத்தி மாற்றுக.",
        "questions": [
            {"id": "Q-REM-ENG-1", "textEn": "Change into Passive Voice: 'The teacher praised the diligent student.'", "textTa": "செயப்பாட்டு வினையாக மாற்றுக: 'The teacher praised the diligent student.'", "marks": 2, "answer": "The diligent student was praised by the teacher."},
            {"id": "Q-REM-ENG-2", "textEn": "Begin with 'Had': 'If he had studied regularly, he would have scored a centum.'", "textTa": "'Had' எனத் தொடங்கி வாக்கியத்தை மாற்றுக.", "marks": 3, "answer": "Had he studied regularly, he would have scored a centum."},
        ],
    },
    "Physics": {
        "formula": "Gauss Law: Phi_E = Integral(E . dA) = Q_enclosed / epsilon_0",
        "explanationEn": "Always draw the closed Gaussian surface matching charge symmetry (spherical, cylindrical, or planar) and express the enclosed charge Q_enc in terms of charge density before integrating.",
        "explanationTa": "மின்னூட்ட சமச்சீருக்கு ஏற்ப காசியன் பரப்பை வரைந்து, உள்ளடக்கிய மின்னூட்டத்தை அடர்த்தியின் அடிப்படையில் எழுதித் தொகையிடவும்.",
        "questions": [
            {"id": "Q-REM-PHY-1", "textEn": "Calculate electric flux through a closed cube enclosing a dipole of +-2 uC.", "textTa": "+-2 uC மின் இருமுனையை உள்ளடக்கிய கனசதுரத்தின் வழியே செல்லும் மின்பாயம் காண்க.", "marks": 2, "answer": "Net enclosed charge Q_enc = 0, hence Flux = 0."},
            {"id": "Q-REM-PHY-2", "textEn": "Apply Kirchhoff's loop rule to a 2-loop bridge circuit and write the balance equation.", "textTa": "இரு சுற்று மின்வலையில் கிர்க்காஃப் விதியைப் பயன்படுத்தி சமநிலைச் சமன்பாட்டை எழுதுக.", "marks": 3, "answer": "P / Q = R / S at null galvanometer deflection."},
        ],
    },
    "Chemistry": {
        "formula": "First-Order Rate Constant: k = (2.303 / t) * log([A]_0 / [A])",
        "explanationEn": "Verify ligand alphabetical order before metal oxidation state in Roman numerals for IUPAC naming, and check time units (s^-1 or min^-1) in rate constant problems.",
        "explanationTa": "IUPAC பெயரிடலில் ஈனிகளை அகரவரிசைப்படுத்தி உலோக ஆக்சிஜனேற்ற நிலையை ரோமன் எண்களில் எழுதுக.",
        "questions": [
            {"id": "Q-REM-CHE-1", "textEn": "Write the IUPAC name of [Co(NH3)5Cl]Cl2.", "textTa": "[Co(NH3)5Cl]Cl2 சேர்மத்தின் IUPAC பெயர் எழுதுக.", "marks": 2, "answer": "Pentaamminechloridocobalt(III) chloride"},
            {"id": "Q-REM-CHE-2", "textEn": "A first-order reaction is 75% complete in 60 min. Find half-life t_1/2.", "textTa": "முதல் வகை வினை 60 நிமிடத்தில் 75% நிறைவடைந்தால் அரைவாழ்வுக் காலம் காண்க.", "marks": 3, "answer": "Two half-lives = 60 min => t_1/2 = 30 min."},
        ],
    },
    "Commerce": {
        "formula": "Capital Market vs Money Market: Tenure (>1 yr vs <=1 yr) & Regulators (SEBI vs RBI)",
        "explanationEn": "Compare financial markets strictly on 4 structured dimensions: Duration, Instruments, Participants, and Regulatory Authority.",
        "explanationTa": "நிதிச் சந்தைகளைக் காலம், கருவிகள், பங்கேற்பாளர்கள் மற்றும் ஒழுங்குமுறை ஆணையம் ஆகிய நான்கு அடிப்படைகளில் ஒப்பிடுக.",
        "questions": [
            {"id": "Q-REM-COM-1", "textEn": "Give two examples each for Money Market and Capital Market instruments.", "textTa": "பணச் சந்தை மற்றும் மூலதனச் சந்தைக் கருவிகளுக்கு தலா இரு எடுத்துக்காட்டுகள் தருக.", "marks": 2, "answer": "Money Market: Treasury Bills, Commercial Paper; Capital Market: Equity Shares, Debentures."},
            {"id": "Q-REM-COM-2", "textEn": "Distinguish between Primary Market and Secondary Market on three grounds.", "textTa": "முதல் நிலைச் சந்தை மற்றும் இரண்டாம் நிலைச் சந்தையை மூன்று அடிப்படையில் வேறுபடுத்துக.", "marks": 3, "answer": "New issue vs existing securities; direct capital raising vs liquidity."},
        ],
    },
    "Accountancy": {
        "formula": "Subscription Income = Received + Closing Outstanding - Opening Outstanding",
        "explanationEn": "Draw a simple T-account for Subscription, placing Opening Outstanding & Closing Advance on the Debit side and Closing Outstanding & Opening Advance on the Credit side.",
        "explanationTa": "சந்தா கணக்கில் தொடக்க நிலுவை மற்றும் இறுதி முன்பணத்தை பற்றுப் பக்கத்திலும், இறுதி நிலுவையை வரவுப் பக்கத்திலும் பதிவிடுக.",
        "questions": [
            {"id": "Q-REM-ACC-1", "textEn": "Subscriptions received Rs.40,000; Closing Outstanding Rs.4,000; Opening Outstanding Rs.3,000. Find Income & Expenditure credit.", "textTa": "பெற்ற சந்தா ரூ.40,000; இறுதி நிலுவை ரூ.4,000; தொடக்க நிலுவை ரூ.3,000 எனில் வருவாய் கணக்கில் வரவு வைக்க வேண்டிய தொகை காண்க.", "marks": 2, "answer": "40,000 + 4,000 - 3,000 = Rs. 41,000."},
            {"id": "Q-REM-ACC-2", "textEn": "A and B share profits 3:2. C joins for 1/5 share. Calculate Sacrificing Ratio.", "textTa": "A மற்றும் B 3:2 விகிதத்தில் பங்கு கொள்கின்றனர். C 1/5 பங்குக்குச் சேர்ந்தால் தியாக விகிதம் காண்க.", "marks": 3, "answer": "Sacrificing Ratio = 3:2 (equals old ratio when C's acquisition terms are unspecified)."},
        ],
    },
    "Computer Science": {
        "formula": "LEGB Scope Order: Local -> Enclosed -> Global -> Built-in",
        "explanationEn": "Trace inner functions outward: Python resolves any unqualified name in Local scope first, then Enclosing functions, then Module Global, and finally Built-ins.",
        "explanationTa": "பைத்தானில் மாறிகளின் மதிப்பு Local -> Enclosed -> Global -> Built-in என்ற வரிசையில் தீர்மானிக்கப்படுகிறது.",
        "questions": [
            {"id": "Q-REM-CSC-1", "textEn": "Predict the output when a local variable shadows a global variable inside a function.", "textTa": "செயற்கூறுக்குள் உள்ளமை மாறி முழுதளாவிய மாறியை மறைக்கும்போது வெளியீட்டைக் கணிக்க.", "marks": 2, "answer": "Inside function prints local value; outside prints global value."},
            {"id": "Q-REM-CSC-2", "textEn": "Write binary search loop condition and mid-index update for ascending array A.", "textTa": "ஏறுவரிசைப் பட்டியலில் இருமத் தேடலின் நடு உறுப்பு (mid) மற்றும் எல்லை மாற்றத்தை எழுதுக.", "marks": 3, "answer": "while low <= high: mid = (low + high) // 2; update low = mid + 1 or high = mid - 1."},
        ],
    },
    "Computer Applications": {
        "formula": "PHP Associative Array: foreach ($marks as $subj => $val) { ... }",
        "explanationEn": "Use '=>' when assigning key-value pairs in PHP associative arrays and sanitize $_POST values before running parameterized MySQL queries.",
        "explanationTa": "PHP-இல் தொடர்புறு அணிகளில் '=>' குறியீட்டைப் பயன்படுத்தி திறவுகோல்-மதிப்பு இணைகளை உருவாக்குக.",
        "questions": [
            {"id": "Q-REM-CAP-1", "textEn": "Write a PHP foreach loop to print all student names and marks from an associative array.", "textTa": "தொடர்புறு அணியிலிருந்து மாணவர் பெயர் மற்றும் மதிப்பெண்களை அச்சிடும் PHP foreach மடக்கை எழுதுக.", "marks": 2, "answer": "foreach ($scores as $name => $m) { echo \"$name: $m\"; }"},
            {"id": "Q-REM-CAP-2", "textEn": "Explain 1:N cardinality in an ER diagram with Student and Marks tables.", "textTa": "மாணவர் மற்றும் மதிப்பெண் அட்டவணைகளுக்கு இடையேயான 1:N உறவுநிலையை ER வரைபடத்தில் விளக்குக.", "marks": 3, "answer": "One student record links to multiple assessment mark rows via foreign key RollNo."},
        ],
    },
    "Automobile Technology": {
        "formula": "4-Stroke Firing Order (4-Cyl): 1 - 3 - 4 - 2 (720 deg Crank Rotation)",
        "explanationEn": "Recall that a 4-stroke engine completes one power cycle in 2 crankshaft revolutions (720 deg), with each cylinder firing every 180 deg of crank angle.",
        "explanationTa": "4-வீச்சு இயந்திரத்தில் 720 டிகிரி கிராங்க் சுழற்சியில் 1-3-4-2 என்ற வரிசையில் எரிதல் நிகழ்கிறது.",
        "questions": [
            {"id": "Q-REM-AUT-1", "textEn": "State the order of strokes in a 4-stroke SI engine and identify the power stroke.", "textTa": "4-வீச்சு பெட்ரோல் இயந்திரத்தின் நான்கு வீச்சுகளை வரிசையாகக் கூறுக.", "marks": 2, "answer": "Suction -> Compression -> Power (Expansion) -> Exhaust."},
            {"id": "Q-REM-AUT-2", "textEn": "Explain Pascal's Law in hydraulic braking from master cylinder to wheel cylinders.", "textTa": "ஹைட்ராலிக் பிரேக் அமைப்பில் பாஸ்கல் விதி எவ்வாறு செயல்படுகிறது என விளக்குக.", "marks": 3, "answer": "Fluid pressure applied at master cylinder transmits equally to all wheel cylinders."},
        ],
    },
}


@router.post("/generate-drill", summary="Generate AI Personalized Remedial Worksheet")
async def generate_drill(payload: RemedialGenerateRequest, authorization: Optional[str] = Header(None)):
    """
    Generates foundation-level and equivalent practice questions for diagnosed weak concepts.
    """
    caller = require_caller(authorization)
    require_subject_access(caller, payload.subject)
    student = next((s for s in db.students if s["id"] == payload.studentId), None)
    student_name = student["name"] if student else "K. Vignesh"
    drill_id = f"DRILL-2026-REM-{uuid.uuid4().hex[:6].upper()}"

    subj = (payload.subject or "").strip()
    tpl = next((v for k, v in SUBJECT_REMEDIAL_TEMPLATES.items() if k.lower() == subj.lower()), None)
    if tpl:
        worked = {
            "title": f"Concept Clarification ({subj}): {payload.conceptTarget}",
            "formula": tpl["formula"],
            "explanationEn": tpl["explanationEn"],
            "explanationTa": tpl["explanationTa"],
        }
        practice_qs = tpl["questions"]
    else:
        worked = {
            "title": f"Concept Clarification: {payload.conceptTarget}",
            "formula": "A_ij = (-1)^(i+j) * M_ij",
            "explanationEn": "Remember that the sign checkerboard matrix [[+, -, +], [-, +, -], [+, -, +]] must be applied before or during cofactor computation. In Step 2, students commonly miss the negative sign for A_12, A_21, A_23, and A_32.",
            "explanationTa": "3x3 அணியின் இணைக்காரணி அணியைக் காணும்போது குறி அணி [[+, -, +], [-, +, -], [+, -, +]]-ஐ கவனத்தில் கொள்ள வேண்டும். A_12, A_21, A_23, A_32 உறுப்புகளுக்கு குறை குறி கட்டாயம் வரும்.",
        }
        practice_qs = [
            {
                "id": "Q-REM-1",
                "textEn": "For matrix A = [[1, 2], [3, 4]], find the cofactor of element a_12.",
                "textTa": "A = [[1, 2], [3, 4]] என்ற அணியில் a_12 உறுப்பின் இணைக்காரணியைக் காண்க.",
                "marks": 1,
                "answer": "A_12 = (-1)^(1+2) * (3) = -3",
            },
            {
                "id": "Q-REM-2",
                "textEn": "Evaluate the cofactor matrix and hence adj(A) for A = [[2, 1, 3], [0, 4, -1], [1, 2, 0]].",
                "textTa": "A = [[2, 1, 3], [0, 4, -1], [1, 2, 0]] என்ற அணியின் இணைக்காரணி அணி மற்றும் சேர்ப்பு அணி காண்க.",
                "marks": 3,
                "answer": "adj(A) = [[2, 6, -13], [-1, -3, 2], [-4, -3, 8]]",
            },
        ]

    if payload.questionCount and payload.questionCount > 0:
        practice_qs = practice_qs[: payload.questionCount]

    drill = {
        "drillId": drill_id,
        "subject": subj or "Mathematics",
        "studentName": student_name,
        "studentTarget": f"{student_name} & 4 others",
        "targetTime": "15 Minutes",
        "concept": payload.conceptTarget,
        "workedExample": worked if payload.includeWorkedExamples is not False else None,
        "practiceQuestions": practice_qs,
        "scheduledDueDate": "2026-11-14",
    }

    db.add_audit_log(
        user=caller["name"],
        action=f"Synthesized personalized remedial drill '{drill_id}' for {student_name} ({payload.conceptTarget})",
    )

    return drill

