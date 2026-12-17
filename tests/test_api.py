"""
Automated Comprehensive Test Suite for ExamIQ FastAPI Backend
Tests all endpoints, auth enforcement, and negative/error cases against frontend contract specifications.
"""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def _get_auth_headers(email: str = "admin@gmail.com", password: str = "admin@123") -> dict:
    res = client.post(
        "/api/v1/auth/login",
        json={"schoolCode": "33240100201", "userIdentity": email, "password": password},
    )
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['token']}"}


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["database"] == "online"

    res_v1 = client.get("/api/v1/health")
    assert res_v1.status_code == 200
    assert res_v1.json()["status"] == "healthy"


def test_unauthenticated_access_rejected():
    assert client.get("/api/v1/admin/audit-logs").status_code == 401
    assert client.get("/api/v1/admin/schools").status_code == 401
    assert client.get("/api/v1/admin/users").status_code == 401
    assert client.post("/api/v1/dataset/rebuild").status_code == 401
    assert client.get("/api/v1/questions").status_code == 401
    assert client.get("/api/v1/papers/formats").status_code == 401
    assert client.get("/api/v1/students").status_code == 401
    assert client.get("/api/v1/marks/12-A/UT2").status_code == 401


def test_auth_login_admin():
    res = client.post(
        "/api/v1/auth/login",
        json={
            "schoolCode": "33240100201",
            "userIdentity": "admin@gmail.com",
            "password": "admin@123",
            "role": "admin",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "token" in data
    assert data["user"]["role"] == "admin"

    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {data['token']}"})
    assert me.status_code == 200
    assert me.json()["user"]["email"] == "admin@gmail.com"


def test_auth_login_teacher():
    res = client.post(
        "/api/v1/auth/login",
        json={
            "schoolCode": "33240100201",
            "userIdentity": "meenakshi.pgt@tnschools.gov.in",
            "password": "password123",
            "role": "teacher",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert data["user"]["role"] == "teacher"


def test_staff_cannot_access_admin_or_other_subject():
    headers = _get_auth_headers("meenakshi.pgt@tnschools.gov.in", "password123")
    assert client.get("/api/v1/admin/audit-logs", headers=headers).status_code == 403
    assert client.get("/api/v1/admin/users", headers=headers).status_code == 403
    assert client.post("/api/v1/dataset/rebuild", headers=headers).status_code == 403
    assert client.get("/api/v1/questions?subject=Physics", headers=headers).status_code == 403


def test_auth_emis_sso():
    res = client.post("/api/v1/auth/emis-sso", json={"emisAuthCode": "emis_oauth_code_xyz123"})
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "token" in data

    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {data['token']}"})
    assert me.status_code == 200


def test_syllabus_hierarchy():
    headers = _get_auth_headers()
    res = client.get("/api/v1/syllabus/12-A/maths", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["classId"] == "12-A"
    assert "chapters" in data
    assert len(data["chapters"]) >= 7


def test_syllabus_sample_id():
    headers = _get_auth_headers()
    res = client.get("/api/v1/syllabus/sample-id/sample-id", headers=headers)
    assert res.status_code == 200
    assert "chapters" in res.json()


def test_syllabus_lock_toggle():
    headers = _get_auth_headers()
    res = client.put(
        "/api/v1/syllabus/lock/toggle",
        headers=headers,
        json={
            "classId": "12-A",
            "lockActive": True,
            "enrichmentPreviewAllowed": False,
            "teacherId": "T-TN-48291",
            "notes": "Testing lock toggle",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "updated"
    assert data["lockActive"] is True


def test_syllabus_subtopic_status():
    headers = _get_auth_headers()
    res = client.post(
        "/api/v1/syllabus/subtopic/status",
        headers=headers,
        json={
            "classId": "12-A",
            "subtopicId": "4.3",
            "newStatus": "completed",
            "completionDate": "2024-11-10",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert data["subtopicId"] == "4.3"
    assert data["eligibleForPaperGeneration"] is True

    bad = client.post(
        "/api/v1/syllabus/subtopic/status",
        headers=headers,
        json={"classId": "12-A", "subtopicId": "999.9", "newStatus": "completed"},
    )
    assert bad.status_code == 404


def test_resources_list():
    headers = _get_auth_headers()
    res = client.get("/api/v1/resources?stream=academic&medium=bilingual", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "total" in data
    assert "resources" in data
    assert len(data["resources"]) > 0


def test_resources_import():
    headers = _get_auth_headers()
    res = client.post(
        "/api/v1/resources/import",
        headers=headers,
        json={
            "title": "DGE Model Paper 2024",
            "type": "Model Question Paper",
            "medium": "Tamil & English",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "queued_for_ocr"
    assert "resourceId" in data


def test_resources_version_diff():
    headers = _get_auth_headers()
    res = client.get("/api/v1/resources/version-diff", headers=headers)
    assert res.status_code == 200
    assert "changes" in res.json()


def test_questions_get():
    headers = _get_auth_headers()
    res = client.get("/api/v1/questions?chapterId=1&marks=5", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "totalFound" in data
    assert "questions" in data
    assert len(data["questions"]) > 0


def test_questions_add_and_null_safety():
    headers = _get_auth_headers()
    res = client.post(
        "/api/v1/questions",
        headers=headers,
        json={
            "chapterId": 2,
            "topic": "De Moivre Theorem",
            "marks": 5,
            "type": "Long Answer",
            "difficulty": None,
            "questionEn": "Prove De Moivre Theorem for rational index n.",
            "questionTa": None,
            "rubric": None,
            "answerKey": "Proof verified.",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "created"
    assert "questionId" in data

    search_res = client.get("/api/v1/questions?difficulty=Medium&search=Moivre", headers=headers)
    assert search_res.status_code == 200
    assert search_res.json()["totalFound"] >= 1


def test_paper_generate_and_regenerate_and_export():
    headers = _get_auth_headers()
    res = client.post(
        "/api/v1/papers/generate",
        headers=headers,
        json={
            "title": "Class 12 Mid-Term Examination — Mathematics",
            "classId": "12-A",
            "testType": "Mid-Term",
            "totalMarks": 50,
            "durationMinutes": 90,
            "language": "bilingual",
            "taughtTopicsOnly": True,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert "paperId" in data
    assert data["totalMarks"] == 50
    assert "sections" in data
    assert len(data["sections"]) == 4

    paper_id = data["paperId"]
    first_q = data["sections"][0]["questions"][0]
    regen = client.post(
        "/api/v1/papers/regenerate-question",
        headers=headers,
        json={
            "paperId": paper_id,
            "currentQuestionId": str(first_q["no"]),
            "reason": "Teacher prefers alternative",
        },
    )
    assert regen.status_code == 200
    assert regen.json()["status"] == "success"
    assert "replacementQuestion" in regen.json()

    pdf_res = client.get(f"/api/v1/papers/{paper_id}/export/pdf", headers=headers)
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"

    missing = client.get("/api/v1/papers/NON-EXISTENT-ID/export/pdf", headers=headers)
    assert missing.status_code == 404


def test_evaluations_upload_scan():
    headers = _get_auth_headers()
    res = client.post(
        "/api/v1/evaluations/upload-scan",
        headers=headers,
        json={
            "testId": "TEST-UT2-MAT",
            "studentId": "STD-12A-14",
            "scanFileBase64": "data:image/jpeg;base64,...",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert "evaluationId" in data
    assert data["confidenceScore"] > 90


def test_evaluations_approve():
    headers = _get_auth_headers()
    res = client.put(
        "/api/v1/evaluations/EVAL-2024-UT2-014/approve",
        headers=headers,
        json={
            "finalApprovedMarks": 4.0,
            "teacherAdjustmentNotes": "Partial credit for intermediate transpose matrix formula.",
            "teacherId": "T-TN-48291",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "approved"
    assert data["finalApprovedMarks"] == 4.0

    missing = client.put(
        "/api/v1/evaluations/NON-EXISTENT/approve",
        headers=headers,
        json={"finalApprovedMarks": 4.0},
    )
    assert missing.status_code == 404


def test_marks_get():
    headers = _get_auth_headers()
    res = client.get("/api/v1/marks/12-A/UT2", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "classAverage" in data
    assert "students" in data
    assert len(data["students"]) > 0


def test_marks_batch_import():
    headers = _get_auth_headers()
    res = client.post(
        "/api/v1/marks/batch-import",
        headers=headers,
        json={
            "testId": "TEST-UT2-MAT",
            "csvRows": [{"rollNo": "12101", "q1": 1, "q2": 2, "q3": 3, "q4": 5, "q5": 5, "total": 16}],
        },
    )
    assert res.status_code == 200
    assert res.json()["status"] == "imported"

    bad = client.post(
        "/api/v1/marks/batch-import",
        headers=headers,
        json={"testId": "TEST-UT2-MAT", "csvRows": [{"rollNo": "12101", "q1": "bad"}]},
    )
    assert bad.status_code == 400


def test_student_dna():
    headers = _get_auth_headers()
    res = client.get("/api/v1/students/STD-12A-14/learning-dna", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["studentId"] == "STD-12A-14"
    assert "conceptMastery" in data
    assert "diagnosedMisconceptions" in data

    missing = client.get("/api/v1/students/NON-EXISTENT/learning-dna", headers=headers)
    assert missing.status_code == 404


def test_remedial_generate_drill():
    headers = _get_auth_headers()
    res = client.post(
        "/api/v1/remedial/generate-drill",
        headers=headers,
        json={
            "studentId": "STD-12A-14",
            "conceptTarget": "Cofactor Matrix Signs & Adjoint Evaluation",
            "questionCount": 5,
            "includeWorkedExamples": True,
            "language": "bilingual",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert "drillId" in data
    assert "workedExample" in data
    assert "practiceQuestions" in data


def test_homework_create():
    headers = _get_auth_headers()
    res = client.post(
        "/api/v1/homework/create",
        headers=headers,
        json={
            "classId": "12-A",
            "title": "Chapter 1 & 2 Adjoint & De Moivre Homework Drill",
            "dueDate": "2024-11-15",
            "targetedStudentIds": ["STD-12A-14", "STD-12A-35"],
            "questionIds": ["Q-MAT-0101", "Q-MAT-0201"],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "assigned"
    assert data["totalAssigned"] == 2


def test_vocational():
    headers = _get_auth_headers()
    res = client.get("/api/v1/vocational/452", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["tradeCode"] == "452"
    assert "modules" in data
    assert "practicalRubrics" in data

    missing = client.get("/api/v1/vocational/999", headers=headers)
    assert missing.status_code == 404


def test_reports_class_summary():
    headers = _get_auth_headers()
    res = client.get("/api/v1/reports/class-summary/12-A", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["classId"] == "12-A"
    assert "averageScore" in data
    assert "syllabusCompletedPercentage" in data


def test_admin_audit_logs():
    headers = _get_auth_headers()
    res = client.get("/api/v1/admin/audit-logs", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "totalLogs" in data
    assert "logs" in data
    assert len(data["logs"]) > 0


def test_admin_schools():
    headers = _get_auth_headers()
    res = client.get("/api/v1/admin/schools", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "schools" in data
    assert len(data["schools"]) >= 4
