"""
Comprehensive Verification Suite for:
1. Role & Subject-Based Logins (Admin + all 8 subject staff accounts)
2. Admin User CRUD (create multi-subject staff, update, delete/revoke access, RBAC 403 checks)
3. Question Paper Format Upload (strict PDF/DOCX/DOC validation, parsing, auto-apply & reset)
4. Question Paper Data Accuracy & Export Verification across all 8 subjects (including Mathematics)
"""

import io
import os
import sys
import unittest

import docx
import pymupdf
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.main import app
from backend.services.access_store import SUBJECTS_CATALOG
from backend.services.paper_exporter import export_paper_to_docx, export_paper_to_pdf


class TestAccessFormatsAndPapers(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def _login(self, email: str, password: str):
        return self.client.post("/api/v1/auth/login", json={
            "schoolCode": "33240100201",
            "userIdentity": email,
            "password": password,
        })

    def test_01_all_default_logins_and_invalid_password(self):
        expected_accounts = [
            ("admin@gmail.com", "admin@123", "admin", SUBJECTS_CATALOG),
            ("tamil@gmail.com", "tamil@123", "staff", ["Tamil"]),
            ("english@gmail.com", "english@123", "staff", ["English"]),
            ("physics@gmail.com", "physics@123", "staff", ["Physics"]),
            ("chemistry@gmail.com", "chemistry@123", "staff", ["Chemistry"]),
            ("mathematics@gmail.com", "mathematics@123", "staff", ["Mathematics"]),
            ("commerce@gmail.com", "commerce@123", "staff", ["Commerce"]),
            ("accountancy@gmail.com", "accountancy@123", "staff", ["Accountancy"]),
            ("computerscience@gmail.com", "computerscience@123", "staff", ["Computer Science"]),
            ("computerapplications@gmail.com", "computerapplications@123", "staff", ["Computer Applications"]),
            ("automobiletechnology@gmail.com", "automobiletechnology@123", "staff", ["Automobile Technology"]),
        ]
        for email, pw, role, subjects in expected_accounts:
            res = self._login(email, pw)
            self.assertEqual(res.status_code, 200, f"Login failed for {email}: {res.text}")
            data = res.json()
            self.assertEqual(data["user"]["role"], role)
            self.assertEqual(data["user"]["allowedSubjects"], subjects)

        bad_res = self._login("physics@gmail.com", "wrong_pw")
        self.assertEqual(bad_res.status_code, 401)

    def test_02_admin_user_lifecycle_and_rbac(self):
        admin_token = self._login("admin@gmail.com", "admin@123").json()["token"]
        phy_token = self._login("physics@gmail.com", "physics@123").json()["token"]

        # Staff cannot list or create users
        self.assertEqual(
            self.client.get("/api/v1/admin/users", headers={"Authorization": f"Bearer {phy_token}"}).status_code,
            403,
        )

        # Staff cannot generate paper for unallotted subject
        denied_gen = self.client.post(
            "/api/v1/papers/generate",
            headers={"Authorization": f"Bearer {phy_token}"},
            json={"subject": "Chemistry", "totalMarks": 50},
        )
        self.assertEqual(denied_gen.status_code, 403)

        # Admin creates multi-subject staff
        test_email = "test_multi_staff@gmail.com"
        self.client.delete(f"/api/v1/admin/users/{test_email}", headers={"Authorization": f"Bearer {admin_token}"})

        create_res = self.client.post(
            "/api/v1/admin/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "name": "Multi Subject Teacher",
                "email": test_email,
                "password": "multi@123",
                "role": "staff",
                "allowedSubjects": ["Physics", "Mathematics"],
            },
        )
        self.assertEqual(create_res.status_code, 200, create_res.text)

        # Multi-subject staff logs in and accesses both Physics & Mathematics
        multi_login = self._login(test_email, "multi@123")
        self.assertEqual(multi_login.status_code, 200)
        multi_token = multi_login.json()["token"]
        self.assertEqual(multi_login.json()["user"]["allowedSubjects"], ["Physics", "Mathematics"])

        ok_math = self.client.post(
            "/api/v1/papers/generate",
            headers={"Authorization": f"Bearer {multi_token}"},
            json={"subject": "Mathematics", "totalMarks": 50},
        )
        self.assertEqual(ok_math.status_code, 200)
        self.assertEqual(ok_math.json()["subjectRaw"], "Mathematics")

        # Admin deletes user -> login immediately blocked
        del_res = self.client.delete(
            f"/api/v1/admin/users/{test_email}",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        self.assertEqual(del_res.status_code, 200)
        self.assertEqual(self._login(test_email, "multi@123").status_code, 401)

        # Primary admin cannot be deleted
        self.assertEqual(
            self.client.delete("/api/v1/admin/users/admin@gmail.com", headers={"Authorization": f"Bearer {admin_token}"}).status_code,
            400,
        )

    def test_03_paper_format_upload_pdf_word_only_and_apply(self):
        admin_token = self._login("admin@gmail.com", "admin@123").json()["token"]
        headers = {"Authorization": f"Bearer {admin_token}"}

        # 1. Reject non-PDF/Word file
        bad_up = self.client.post(
            "/api/v1/papers/formats/upload",
            headers=headers,
            data={"targetRole": "admin", "subject": "Physics"},
            files={"file": ("bad_format.txt", b"Part I: 10 x 1 = 10", "text/plain")},
        )
        self.assertEqual(bad_up.status_code, 400)

        # 2. Upload valid DOCX format (Custom 40 Marks: Part I 10x1=10, Part II 5x2=10, Part III 5x4? Wait: 2x5=10, Part III 3+2 -> 10+10+6+15? Let's use 10*1 + 5*2 + 5*3 + 3*5 = 50)
        d = docx.Document()
        d.add_paragraph("CUSTOM MODEL HIGHER SECONDARY EXAMINATION")
        d.add_paragraph("Maximum Marks: 50   Time Allowed: 120 Minutes")
        d.add_paragraph("PART - I\nAnswer all questions. 10 x 1 = 10")
        d.add_paragraph("PART - II\nAnswer any 5 out of 7 questions. 5 x 2 = 10")
        d.add_paragraph("PART - III\nAnswer any 5 out of 7 questions. 5 x 3 = 15")
        d.add_paragraph("PART - IV\nAnswer all either or questions. 3 x 5 = 15")
        buf_docx = io.BytesIO()
        d.save(buf_docx)

        up_docx = self.client.post(
            "/api/v1/papers/formats/upload",
            headers=headers,
            data={"targetRole": "admin", "subject": "Physics"},
            files={
                "file": (
                    "custom_physics_50m.docx",
                    buf_docx.getvalue(),
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                )
            },
        )
        self.assertEqual(up_docx.status_code, 200, up_docx.text)
        fmt_docx = up_docx.json()["format"]
        self.assertEqual(fmt_docx["fileType"], "docx")
        self.assertEqual(fmt_docx["totalMarks"], 50)
        self.assertEqual(len(fmt_docx["parts"]), 4)

        # Generate paper as admin -> should automatically use uploaded format
        gen_res = self.client.post(
            "/api/v1/papers/generate",
            headers=headers,
            json={"subject": "Physics", "totalMarks": 70, "useUploadedFormat": True},
        )
        self.assertEqual(gen_res.status_code, 200)
        paper = gen_res.json()
        self.assertEqual(paper["formatUsed"]["source"], "uploaded")
        self.assertEqual(paper["formatUsed"]["filename"], "custom_physics_50m.docx")
        self.assertEqual(paper["totalMarks"], 50)

        # Reset to board default when useUploadedFormat is False
        def_res = self.client.post(
            "/api/v1/papers/generate",
            headers=headers,
            json={"subject": "Physics", "totalMarks": 70, "useUploadedFormat": False},
        )
        self.assertEqual(def_res.status_code, 200)
        self.assertEqual(def_res.json()["formatUsed"]["source"], "board_default")
        self.assertEqual(def_res.json()["totalMarks"], 70)

        # 3. Upload valid PDF format for Chemistry staff
        pdf_doc = pymupdf.open()
        page = pdf_doc.new_page()
        page.insert_text(
            (50, 50),
            "TN MODEL CHEMISTRY TEST\nMaximum Marks: 40\nTime Allowed: 75 Minutes\n"
            "PART I\nAnswer all questions 10 x 1 = 10\n"
            "PART II\nAnswer any 5 out of 6 questions 5 x 2 = 10\n"
            "PART IV\nAnswer all either or questions 4 x 5 = 20\n",
        )
        pdf_bytes = pdf_doc.tobytes()
        pdf_doc.close()

        up_pdf = self.client.post(
            "/api/v1/papers/formats/upload",
            headers=headers,
            data={"targetRole": "staff", "subject": "Chemistry"},
            files={"file": ("chem_staff_40m.pdf", pdf_bytes, "application/pdf")},
        )
        self.assertEqual(up_pdf.status_code, 200, up_pdf.text)
        fmt_pdf = up_pdf.json()["format"]
        self.assertEqual(fmt_pdf["fileType"], "pdf")
        self.assertEqual(fmt_pdf["totalMarks"], 40)

        # Chemistry staff generates paper -> auto-uses staff format
        chem_token = self._login("chemistry@gmail.com", "chemistry@123").json()["token"]
        chem_gen = self.client.post(
            "/api/v1/papers/generate",
            headers={"Authorization": f"Bearer {chem_token}"},
            json={"subject": "Chemistry", "totalMarks": 70, "useUploadedFormat": True},
        )
        self.assertEqual(chem_gen.status_code, 200)
        self.assertEqual(chem_gen.json()["formatUsed"]["filename"], "chem_staff_40m.pdf")
        self.assertEqual(chem_gen.json()["totalMarks"], 40)

        # Clean up uploaded test formats
        self.client.delete(f"/api/v1/papers/formats/{fmt_docx['formatId']}", headers=headers)
        self.client.delete(f"/api/v1/papers/formats/{fmt_pdf['formatId']}", headers=headers)

    def test_04_verify_paper_data_types_marks_and_exports_all_10_subjects(self):
        admin_token = self._login("admin@gmail.com", "admin@123").json()["token"]
        headers = {"Authorization": f"Bearer {admin_token}"}
        subject_targets = [
            ("Tamil", 90),
            ("English", 90),
            ("Physics", 70),
            ("Chemistry", 70),
            ("Mathematics", 90),
            ("Commerce", 90),
            ("Accountancy", 90),
            ("Computer Science", 70),
            ("Computer Applications", 70),
            ("Automobile Technology", 70),
        ]
        for subject, marks in subject_targets:
            res = self.client.post("/api/v1/papers/generate", headers=headers, json={
                "subject": subject,
                "totalMarks": marks,
                "durationMinutes": 180,
                "language": "bilingual",
                "taughtTopicsOnly": True,
                "useUploadedFormat": False,
            })
            self.assertEqual(res.status_code, 200, f"Failed generating {subject}: {res.text}")
            paper = res.json()
            self.assertEqual(paper["subjectRaw"], subject)
            self.assertEqual(paper["totalMarks"], marks)
            self.assertEqual(sum(s["totalMarks"] for s in paper["sections"]), marks)

            seen_ids = set()
            for sec in paper["sections"]:
                self.assertGreater(len(sec["questions"]), 0, f"Empty section in {subject}")
                for q in sec["questions"]:
                    self.assertNotIn(q["id"], seen_ids, f"Duplicate ID {q['id']} in {subject}")
                    seen_ids.add(q["id"])
                    self.assertTrue(q.get("textEn", "").strip(), f"Empty textEn in {subject} Q{q.get('no')}")
                    self.assertTrue(q.get("textTa", "").strip(), f"Empty textTa in {subject} Q{q.get('no')}")
                    if q["marks"] == 1:
                        self.assertEqual(q["question_type"], "MCQ")
                        self.assertGreaterEqual(len(q.get("options", [])), 2, f"Missing MCQ options in {subject} Q{q.get('no')}")
                    elif q["marks"] == 2:
                        self.assertEqual(q["question_type"], "Short")
                    elif q["marks"] == 3:
                        self.assertEqual(q["question_type"], "Brief")
                    elif q["marks"] == 5:
                        self.assertIn(q["question_type"], ("Either-or", "Long"))

            # Verify PDF & DOCX exports for each subject
            pdf_bytes = export_paper_to_pdf(paper, include_answers=True)
            docx_bytes = export_paper_to_docx(paper, include_answers=True)
            self.assertGreater(len(pdf_bytes), 5000)
            self.assertGreater(len(docx_bytes), 5000)

    def test_05_subject_scoping_for_tamil_and_english(self):
        tamil_token = self._login("tamil@gmail.com", "tamil@123").json()["token"]
        # Tamil staff gets ONLY Tamil questions
        q_res = self.client.get("/api/v1/questions", headers={"Authorization": f"Bearer {tamil_token}"})
        self.assertEqual(q_res.status_code, 200)
        qs = q_res.json()["questions"]
        self.assertGreater(len(qs), 0)
        self.assertTrue(all(q.get("subject") == "Tamil" for q in qs))

        # Tamil staff cannot query English questions
        denied_q = self.client.get("/api/v1/questions?subject=English", headers={"Authorization": f"Bearer {tamil_token}"})
        self.assertEqual(denied_q.status_code, 403)

        # Tamil remedial drill returns Tamil content, not Mathematics
        rem = self.client.post("/api/v1/remedial/generate-drill", headers={"Authorization": f"Bearer {tamil_token}"}, json={
            "subject": "Tamil",
            "conceptTarget": "புணர்ச்சி விதிகள்",
        })
        self.assertEqual(rem.status_code, 200)
        self.assertEqual(rem.json()["subject"], "Tamil")
        self.assertIn("நிலைமொழி", rem.json()["workedExample"]["explanationTa"])


if __name__ == "__main__":
    unittest.main()
