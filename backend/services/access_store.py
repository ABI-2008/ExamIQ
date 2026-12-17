"""
ExamIQ Persistent User & Role-Based Subject Access Store
Manages admin and subject-staff logins, salted password hashes,
multi-subject assignments, and session token resolution.
"""

import hashlib
import hmac
import json
import os
import pathlib
import secrets
import tempfile
import time
import uuid
from threading import Lock
from typing import Any, Dict, List, Optional, Tuple

DATA_DIR = pathlib.Path(__file__).parent.parent / "data"
USERS_FILE = DATA_DIR / "users.json"

SUBJECTS_CATALOG: List[str] = [
    "Tamil",
    "English",
    "Physics",
    "Chemistry",
    "Mathematics",
    "Commerce",
    "Accountancy",
    "Computer Science",
    "Computer Applications",
    "Automobile Technology",
]

DEFAULT_USERS_SEED = [
    {
        "id": "A-TN-ADMIN-01",
        "email": "admin@gmail.com",
        "password": "admin@123",
        "name": "Dr. K. Arulmozhi",
        "nameTamil": "முனைவர் கே. அருள்மொழி",
        "role": "admin",
        "department": "Principal & Examination Controller",
        "allowedSubjects": list(SUBJECTS_CATALOG),
        "classesAssigned": ["12-A", "12-B", "12-C", "12-V1", "12-V2"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
        "isSystemProtected": True,
    },
    {
        "id": "T-TN-TAM-01",
        "email": "tamil@gmail.com",
        "password": "tamil@123",
        "name": "Pulavar M. Ilanchezhian",
        "nameTamil": "புலவர் ம. இளஞ்செழியன்",
        "role": "staff",
        "department": "Department of Tamil",
        "allowedSubjects": ["Tamil"],
        "classesAssigned": ["12-A", "12-B", "12-C"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-ENG-01",
        "email": "english@gmail.com",
        "password": "english@123",
        "name": "Prof. A. Catherine Mary",
        "nameTamil": "பேரா. அ. கேத்தரின் மேரி",
        "role": "staff",
        "department": "Department of English",
        "allowedSubjects": ["English"],
        "classesAssigned": ["12-A", "12-B", "12-C"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-PHY-01",
        "email": "physics@gmail.com",
        "password": "physics@123",
        "name": "Prof. R. Sundararajan",
        "nameTamil": "பேரா. இரா. சுந்தரராஜன்",
        "role": "staff",
        "department": "Department of Physics",
        "allowedSubjects": ["Physics"],
        "classesAssigned": ["12-A", "12-B"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-CHE-01",
        "email": "chemistry@gmail.com",
        "password": "chemistry@123",
        "name": "Dr. S. Kavitha",
        "nameTamil": "முனைவர் ச. கவிதா",
        "role": "staff",
        "department": "Department of Chemistry",
        "allowedSubjects": ["Chemistry"],
        "classesAssigned": ["12-A", "12-B"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-MAT-01",
        "email": "mathematics@gmail.com",
        "password": "mathematics@123",
        "name": "K. Meenakshi Sundaram",
        "nameTamil": "கே. மீனாட்சி சுந்தரம்",
        "role": "staff",
        "department": "Department of Mathematics",
        "allowedSubjects": ["Mathematics"],
        "classesAssigned": ["12-A", "12-B"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-COM-01",
        "email": "commerce@gmail.com",
        "password": "commerce@123",
        "name": "M. Selvamani",
        "nameTamil": "ம. செல்வமணி",
        "role": "staff",
        "department": "Department of Commerce",
        "allowedSubjects": ["Commerce"],
        "classesAssigned": ["12-C"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-ACC-01",
        "email": "accountancy@gmail.com",
        "password": "accountancy@123",
        "name": "P. Deepa",
        "nameTamil": "ப. தீபா",
        "role": "staff",
        "department": "Department of Accountancy",
        "allowedSubjects": ["Accountancy"],
        "classesAssigned": ["12-C"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-CSC-01",
        "email": "computerscience@gmail.com",
        "password": "computerscience@123",
        "name": "V. Karthikeyan",
        "nameTamil": "வ. கார்த்திகேயன்",
        "role": "staff",
        "department": "Department of Computer Science",
        "allowedSubjects": ["Computer Science"],
        "classesAssigned": ["12-B"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-CAP-01",
        "email": "computerapplications@gmail.com",
        "password": "computerapplications@123",
        "name": "N. Priyadharshini",
        "nameTamil": "ந. பிரியதர்ஷினி",
        "role": "staff",
        "department": "Department of Computer Applications",
        "allowedSubjects": ["Computer Applications"],
        "classesAssigned": ["12-C"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-AUT-01",
        "email": "automobiletechnology@gmail.com",
        "password": "automobiletechnology@123",
        "name": "S. Muruganandam",
        "nameTamil": "ச. முருகானந்தம்",
        "role": "staff",
        "department": "Department of Automobile Technology",
        "allowedSubjects": ["Automobile Technology"],
        "classesAssigned": ["12-V2"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
    {
        "id": "T-TN-48291",
        "email": "meenakshi.pgt@tnschools.gov.in",
        "password": "password123",
        "name": "K. Meenakshi Sundaram",
        "nameTamil": "கே. மீனாட்சி சுந்தரம்",
        "role": "teacher",
        "department": "Department of Mathematics",
        "allowedSubjects": ["Mathematics"],
        "classesAssigned": ["12-A", "12-B"],
        "schoolId": "33240100201",
        "schoolName": "Govt Model Higher Secondary School, Madurai",
    },
]


def hash_password(password: str) -> str:
    """Hashes a plaintext password with a random 16-byte salt using PBKDF2-HMAC-SHA256."""
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"pbkdf2_sha256${salt}${dk.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verifies a plaintext password against its stored PBKDF2 hash."""
    try:
        scheme, salt, expected = stored_hash.split("$", 2)
        if scheme != "pbkdf2_sha256":
            return False
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
        return hmac.compare_digest(dk.hex(), expected)
    except Exception:
        return False


def _make_initials(name: str) -> str:
    parts = [p for p in str(name or "").replace(".", " ").split() if p]
    if not parts:
        return "IQ"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[-1][0]).upper()


def _normalize_subjects(subjects: Optional[List[str]], role: str) -> List[str]:
    if role == "admin":
        if not subjects:
            return list(SUBJECTS_CATALOG)
    if not subjects:
        return []
    valid = []
    for s in subjects:
        match = next((c for c in SUBJECTS_CATALOG if c.lower() == str(s).strip().lower()), None)
        if match and match not in valid:
            valid.append(match)
    return valid


class AccessStore:
    """Thread-safe persistent user registry and token session store."""

    TOKEN_TTL_SECONDS = 24 * 3600

    def __init__(self, users_path: pathlib.Path = USERS_FILE):
        self._path = users_path
        self._lock = Lock()
        self._tokens: Dict[str, Tuple[str, float]] = {}
        self._users: Dict[str, Dict[str, Any]] = {}
        self._load_or_seed()

    def _load_or_seed(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        if self._path.exists():
            try:
                with open(self._path, "r", encoding="utf-8") as f:
                    raw = json.load(f)
                if isinstance(raw, dict) and raw:
                    self._users = raw
                    dirty = False
                    if "admin@gmail.com" not in self._users:
                        self._seed_entry(DEFAULT_USERS_SEED[0])
                        dirty = True
                    else:
                        if set(self._users["admin@gmail.com"].get("allowedSubjects", [])) != set(SUBJECTS_CATALOG):
                            self._users["admin@gmail.com"]["allowedSubjects"] = list(SUBJECTS_CATALOG)
                            dirty = True
                    for entry in DEFAULT_USERS_SEED:
                        em = entry["email"].strip().lower()
                        if em not in self._users and em in ("tamil@gmail.com", "english@gmail.com"):
                            self._seed_entry(entry)
                            dirty = True
                    if dirty:
                        self._save()
                    return
            except Exception as exc:
                raise RuntimeError(f"Failed to load users store at {self._path}: {exc}") from exc

        for entry in DEFAULT_USERS_SEED:
            self._seed_entry(entry)
        self._save()

    def _seed_entry(self, entry: Dict[str, Any]) -> None:
        email = entry["email"].strip().lower()
        self._users[email] = {
            "id": entry["id"],
            "email": email,
            "passwordHash": hash_password(entry["password"]),
            "name": entry["name"],
            "nameTamil": entry.get("nameTamil") or entry["name"],
            "role": entry["role"],
            "department": entry.get("department") or f"Department of {', '.join(entry['allowedSubjects'])}",
            "allowedSubjects": list(entry["allowedSubjects"]),
            "classesAssigned": list(entry.get("classesAssigned") or ["12-A"]),
            "schoolId": entry.get("schoolId", "33240100201"),
            "schoolName": entry.get("schoolName", "Govt Model Higher Secondary School, Madurai"),
            "initials": _make_initials(entry["name"]),
            "isSystemProtected": bool(entry.get("isSystemProtected", False)),
            "createdAt": int(time.time()),
        }

    def _save(self) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp_path = tempfile.mkstemp(dir=str(self._path.parent), prefix=".users_", suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(self._users, f, indent=2, ensure_ascii=False)
            os.replace(tmp_path, self._path)
        except Exception:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
            raise

    @staticmethod
    def _public_user(u: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "id": u["id"],
            "email": u["email"],
            "name": u["name"],
            "nameTamil": u.get("nameTamil") or u["name"],
            "role": u["role"],
            "isAdmin": u["role"] == "admin",
            "department": u.get("department", ""),
            "allowedSubjects": list(u.get("allowedSubjects") or []),
            "classesAssigned": list(u.get("classesAssigned") or ["12-A"]),
            "schoolId": u.get("schoolId", "33240100201"),
            "schoolName": u.get("schoolName", "Govt Model Higher Secondary School, Madurai"),
            "initials": u.get("initials") or _make_initials(u["name"]),
            "isSystemProtected": bool(u.get("isSystemProtected", False)),
        }

    def _prune_expired_tokens_locked(self, now: float) -> None:
        expired = [tok for tok, (_, exp) in self._tokens.items() if exp <= now]
        for tok in expired:
            del self._tokens[tok]

    def _issue_token_locked(self, norm_email: str) -> str:
        now = time.time()
        self._prune_expired_tokens_locked(now)
        token = f"examiq_{secrets.token_urlsafe(32)}"
        self._tokens[token] = (norm_email, now + self.TOKEN_TTL_SECONDS)
        return token

    def authenticate(self, email: str, password: str, school_code: Optional[str] = None) -> Optional[Dict[str, Any]]:
        norm_email = (email or "").strip().lower()
        with self._lock:
            user = self._users.get(norm_email)
            if not user or not verify_password(password or "", user.get("passwordHash", "")):
                return None
            pub = self._public_user(user)
            token = self._issue_token_locked(norm_email)
            return {"token": token, "user": pub}

    def issue_token_for_email(self, email: str) -> Optional[Dict[str, Any]]:
        norm_email = (email or "").strip().lower()
        with self._lock:
            user = self._users.get(norm_email)
            if not user:
                return None
            token = self._issue_token_locked(norm_email)
            return {"token": token, "user": self._public_user(user)}

    def revoke_token(self, auth_header: Optional[str]) -> bool:
        if not auth_header:
            return False
        parts = auth_header.strip().split(None, 1)
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return False
        token = parts[1].strip()
        with self._lock:
            return self._tokens.pop(token, None) is not None

    def resolve_token(self, auth_header: Optional[str]) -> Optional[Dict[str, Any]]:
        if not auth_header:
            return None
        parts = auth_header.strip().split(None, 1)
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return None
        token = parts[1].strip()
        if not token:
            return None
        with self._lock:
            entry = self._tokens.get(token)
            if not entry:
                return None
            email, exp = entry
            if exp <= time.time():
                self._tokens.pop(token, None)
                return None
            user = self._users.get(email)
            return self._public_user(user) if user else None

    def list_users(self) -> List[Dict[str, Any]]:
        with self._lock:
            users = [self._public_user(u) for u in self._users.values()]
        users.sort(key=lambda u: (0 if u["role"] == "admin" else 1, u["email"]))
        return users

    def create_user(
        self,
        email: str,
        password: str,
        name: str,
        role: str = "staff",
        allowed_subjects: Optional[List[str]] = None,
        classes_assigned: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        norm_email = (email or "").strip().lower()
        if not norm_email or "@" not in norm_email:
            raise ValueError("Valid email address is required")
        if not password or len(password) < 4:
            raise ValueError("Password must be at least 4 characters")
        norm_role = (role or "staff").strip().lower()
        if norm_role not in ("admin", "staff", "teacher"):
            raise ValueError("Role must be 'admin' or 'staff'")

        subjects = _normalize_subjects(allowed_subjects, norm_role)
        if norm_role != "admin" and not subjects:
            raise ValueError("Select at least one allowed subject for staff role")

        with self._lock:
            if norm_email in self._users:
                raise ValueError(f"User '{norm_email}' already exists")

            uid = f"{'A' if norm_role == 'admin' else 'T'}-TN-{uuid.uuid4().hex[:5].upper()}"
            display_name = (name or "").strip() or norm_email.split("@")[0].title()
            record = {
                "id": uid,
                "email": norm_email,
                "passwordHash": hash_password(password),
                "name": display_name,
                "nameTamil": display_name,
                "role": norm_role,
                "department": "Administration" if norm_role == "admin" else f"Department of {', '.join(subjects)}",
                "allowedSubjects": subjects,
                "classesAssigned": classes_assigned or (["12-A", "12-B", "12-C", "12-V1", "12-V2"] if norm_role == "admin" else ["12-A", "12-B"]),
                "schoolId": "33240100201",
                "schoolName": "Govt Model Higher Secondary School, Madurai",
                "initials": _make_initials(display_name),
                "isSystemProtected": False,
                "createdAt": int(time.time()),
            }
            self._users[norm_email] = record
            self._save()
            return self._public_user(record)

    def update_user(
        self,
        email: str,
        name: Optional[str] = None,
        role: Optional[str] = None,
        allowed_subjects: Optional[List[str]] = None,
        password: Optional[str] = None,
    ) -> Dict[str, Any]:
        norm_email = (email or "").strip().lower()
        with self._lock:
            record = self._users.get(norm_email)
            if not record:
                raise KeyError(f"User '{norm_email}' not found")

            new_role = (role or record["role"]).strip().lower()
            if new_role not in ("admin", "staff", "teacher"):
                raise ValueError("Role must be 'admin' or 'staff'")
            if record.get("isSystemProtected") and new_role != "admin":
                raise ValueError("Primary system administrator role cannot be downgraded")

            if name is not None and name.strip():
                record["name"] = name.strip()
                record["initials"] = _make_initials(record["name"])

            record["role"] = new_role
            if new_role == "admin":
                record["allowedSubjects"] = list(SUBJECTS_CATALOG)
                record["department"] = "Administration"
            elif allowed_subjects is not None:
                subjects = _normalize_subjects(allowed_subjects, new_role)
                if not subjects:
                    raise ValueError("Staff account must have at least one allowed subject")
                record["allowedSubjects"] = subjects
                record["department"] = f"Department of {', '.join(subjects)}"
            elif not record.get("allowedSubjects"):
                raise ValueError("Staff account must have at least one allowed subject")

            if password and password.strip():
                if len(password.strip()) < 4:
                    raise ValueError("Password must be at least 4 characters")
                record["passwordHash"] = hash_password(password.strip())

            self._save()
            return self._public_user(record)

    def delete_user(self, email: str) -> Dict[str, Any]:
        norm_email = (email or "").strip().lower()
        with self._lock:
            record = self._users.get(norm_email)
            if not record:
                raise KeyError(f"User '{norm_email}' not found")
            if record.get("isSystemProtected") or norm_email == "admin@gmail.com":
                raise ValueError("Primary system administrator account cannot be deleted")

            removed = self._public_user(self._users.pop(norm_email))
            # Revoke active tokens for deleted user
            stale = [tok for tok, (em, _) in self._tokens.items() if em == norm_email]
            for tok in stale:
                self._tokens.pop(tok, None)
            self._save()
            return removed


access_store = AccessStore()
