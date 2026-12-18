// API Client for Frontend-Backend Communication
// Supports 'mock' mode (standalone frontend simulation) and 'live' mode (calls external backend via fetch)

import { API_BASE_URL } from './endpoints.js';
import {
  SCHOOL_DATA,
  INITIAL_SYLLABUS_DATA,
  INITIAL_QUESTION_BANK_DATA,
  RESOURCE_HUB_DATA,
  STUDENTS_DATA,
  ANSWER_EVALUATION_SAMPLES,
  VOCATIONAL_MODULES_DATA
} from '../data/mockData.js';
import {
  DEFAULT_USERS_SEED,
  SUBJECTS_CATALOG,
  SUBJECT_META,
  buildSubjectMockPaper,
  getSubjectQuestions,
  getSubjectRemedialDrill
} from '../data/subjectData.js';

export const getApiMode = () => localStorage.getItem('examiq_api_mode') || 'mock';
export const setApiMode = (mode) => localStorage.setItem('examiq_api_mode', mode);
export const getAuthToken = () => localStorage.getItem('examiq_auth_token') || '';
export const setAuthToken = (token) => localStorage.setItem('examiq_auth_token', token || '');

const MOCK_USERS_KEY = 'examiq_mock_users_v1';
const MOCK_FORMATS_KEY = 'examiq_paper_formats_v1';

function loadMockUsers() {
  try {
    const raw = localStorage.getItem(MOCK_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        let dirty = false;
        const admin = parsed.find((u) => u.email?.toLowerCase() === 'admin@gmail.com');
        if (admin && (admin.allowedSubjects || []).length < SUBJECTS_CATALOG.length) {
          admin.allowedSubjects = [...SUBJECTS_CATALOG];
          dirty = true;
        }
        DEFAULT_USERS_SEED.forEach((seed) => {
          if (!parsed.some((u) => u.email?.toLowerCase() === seed.email.toLowerCase())) {
            parsed.push({ ...seed });
            dirty = true;
          }
        });
        if (dirty) saveMockUsers(parsed);
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not read mock users:', err);
  }
  const seeded = DEFAULT_USERS_SEED.map((u) => ({ ...u }));
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveMockUsers(users) {
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
}

function loadMockFormats() {
  try {
    const raw = localStorage.getItem(MOCK_FORMATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('Could not read mock formats:', err);
  }
  return [];
}

function saveMockFormats(formats) {
  localStorage.setItem(MOCK_FORMATS_KEY, JSON.stringify(formats));
}

function stripPassword(user) {
  const { password, ...pub } = user;
  return {
    ...pub,
    isAdmin: pub.role === 'admin'
  };
}

function validateFormatExtension(filename) {
  const lower = String(filename || '').trim().toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (lower.endsWith('.docx')) return 'docx';
  if (lower.endsWith('.doc')) return 'doc';
  throw new Error('Only PDF (.pdf) or Word (.docx, .doc) files are allowed.');
}

async function parseFormatInBrowser(file, targetRole, subject) {
  const fileType = validateFormatExtension(file.name);
  const buf = await file.arrayBuffer();
  const textSample = new TextDecoder('utf-8', { fatal: false }).decode(buf.slice(0, 200000));
  const cleanText = textSample.replace(/[^\x20-\x7E\n\r]/g, ' ');
  const marksMatch = cleanText.match(/(?:max(?:imum)?\s*marks?|total\s*marks?|marks?)\s*[:\-=]?\s*(\d{2,3})/i);
  const durMatch = cleanText.match(/time\s*(?:allowed)?\s*[:\-=]?\s*(\d{2,3})\s*(?:mins?|minutes?)/i);

  const meta = SUBJECT_META[subject] || SUBJECT_META.Physics;
  const totalMarks = marksMatch ? Number(marksMatch[1]) : meta.defaultMarks;
  const durationMinutes = durMatch ? Number(durMatch[1]) : meta.defaultDuration;

  const m1 = Math.max(2, Math.round(totalMarks * 0.2));
  const m2Ans = Math.max(1, Math.round((totalMarks * 0.16) / 2));
  const m3Ans = Math.max(1, Math.round((totalMarks * 0.24) / 3));
  const rem = totalMarks - (m1 + m2Ans * 2 + m3Ans * 3);
  const m5Ans = Math.max(1, Math.round(rem / 5));
  const adjM1 = m1 + (totalMarks - (m1 + m2Ans * 2 + m3Ans * 3 + m5Ans * 5));

  return {
    formatId: `FMT-${Date.now().toString(36).toUpperCase()}`,
    targetRole: (targetRole || 'admin').toLowerCase(),
    subject: subject || 'Physics',
    filename: file.name,
    fileType,
    customHeader: `Custom Template (${file.name}) — ${subject}`,
    totalMarks,
    durationMinutes,
    parts: [
      { name: 'Part I', nameTamil: 'பகுதி I', marks_per_question: 1, total_questions: adjM1, answer_count: adjM1, section_marks: adjM1, instructions_en: 'Answer ALL questions. Choose the most appropriate answer.', question_type: 'MCQ' },
      { name: 'Part II', nameTamil: 'பகுதி II', marks_per_question: 2, total_questions: m2Ans + 2, answer_count: m2Ans, section_marks: m2Ans * 2, instructions_en: `Answer any ${m2Ans} questions.`, question_type: 'Short', has_compulsory: true, compulsory_question_index: m2Ans + 1 },
      { name: 'Part III', nameTamil: 'பகுதி III', marks_per_question: 3, total_questions: m3Ans + 2, answer_count: m3Ans, section_marks: m3Ans * 3, instructions_en: `Answer any ${m3Ans} questions.`, question_type: 'Brief', has_compulsory: true, compulsory_question_index: m3Ans + 1 },
      { name: 'Part IV', nameTamil: 'பகுதி IV', marks_per_question: 5, total_questions: m5Ans, answer_count: m5Ans, section_marks: m5Ans * 5, instructions_en: 'Answer ALL questions, choosing either (a) or (b).', question_type: 'Either-or', is_either_or: true }
    ],
    parseMode: 'uploaded_template',
    uploadedBy: 'Portal User',
    uploadedAt: Math.floor(Date.now() / 1000)
  };
}

async function requestJson(path, options = {}) {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });
  if (!response.ok) {
    let detail = `HTTP ${response.status} ${response.statusText}`;
    try {
      const errBody = await response.json();
      if (errBody?.detail) detail = errBody.detail;
    } catch {
      // ignore non-json error body
    }
    const err = new Error(detail);
    err.status = response.status;
    throw err;
  }
  return response.json();
}

export const apiClient = {
  async login(credentials) {
    const email = (credentials.userIdentity || '').trim().toLowerCase();
    const password = credentials.password || '';

    if (getApiMode() === 'live') {
      try {
        const res = await requestJson('/auth/login', {
          method: 'POST',
          body: JSON.stringify(credentials)
        });
        if (res.token) setAuthToken(res.token);
        return res;
      } catch (err) {
        if (err.status === 401 || err.status === 403 || err.status === 400) {
          throw err;
        }
        console.warn('Live login unreachable, falling back to mock auth:', err);
      }
    }

    const users = loadMockUsers();
    const matched = users.find((u) => u.email.toLowerCase() === email && u.password === password);
    if (!matched) {
      throw new Error('Invalid email or password');
    }
    const token = `jwt_mock_${matched.role}_${Date.now()}`;
    setAuthToken(token);
    return {
      status: 'success',
      token,
      user: stripPassword(matched)
    };
  },

  async register(payload) {
    const email = (payload.email || '').trim().toLowerCase();
    const password = payload.password || '';
    const name = (payload.name || '').trim();
    const allowedSubjects = Array.isArray(payload.allowedSubjects) && payload.allowedSubjects.length
      ? payload.allowedSubjects
      : (payload.subject ? [payload.subject] : []);
    const classesAssigned = Array.isArray(payload.classesAssigned) && payload.classesAssigned.length
      ? payload.classesAssigned
      : ['12-A'];

    if (!name) throw new Error('Full name is required');
    if (!email || !email.includes('@')) throw new Error('Valid email address is required');
    if (password.length < 4) throw new Error('Password must be at least 4 characters');
    if (!allowedSubjects.length) throw new Error('Please choose your teaching subject');

    if (getApiMode() === 'live') {
      try {
        const res = await requestJson('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            password,
            subject: allowedSubjects[0],
            allowedSubjects,
            classesAssigned
          })
        });
        if (res.token) setAuthToken(res.token);
        return res;
      } catch (err) {
        if (err.status === 400 || err.status === 401 || err.status === 403 || err.status === 422) {
          throw err;
        }
        console.warn('Live register unreachable, falling back to local registry:', err);
      }
    }

    const users = loadMockUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error(`An account for '${email}' already exists`);
    }
    const newUser = {
      id: `T-TN-${Date.now().toString(36).toUpperCase()}`,
      email,
      password,
      name,
      nameTamil: name,
      role: 'staff',
      department: `Department of ${allowedSubjects[0]}`,
      allowedSubjects,
      classesAssigned,
      schoolId: SCHOOL_DATA.schools[0].id,
      schoolName: SCHOOL_DATA.schools[0].name,
      initials: name.split(/\s+/).filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'TS'
    };
    users.push(newUser);
    saveMockUsers(users);
    const token = `jwt_mock_staff_${Date.now()}`;
    setAuthToken(token);
    return {
      status: 'success',
      token,
      user: stripPassword(newUser)
    };
  },

  async listUsers() {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/admin/users');
      } catch (err) {
        if (err.status === 401 || err.status === 403) throw err;
        console.warn('Live listUsers fallback:', err);
      }
    }
    const users = loadMockUsers().map(stripPassword);
    return { total: users.length, subjectsCatalog: SUBJECTS_CATALOG, users };
  },

  async createUser(payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/admin/users', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        if (err.status && err.status < 500) throw err;
        console.warn('Live createUser fallback:', err);
      }
    }

    const users = loadMockUsers();
    const normEmail = (payload.email || '').trim().toLowerCase();
    if (!normEmail || !normEmail.includes('@')) throw new Error('Valid email address is required');
    if (!payload.password || payload.password.length < 4) throw new Error('Password must be at least 4 characters');
    if (users.some((u) => u.email.toLowerCase() === normEmail)) {
      throw new Error(`User '${normEmail}' already exists`);
    }
    const role = (payload.role || 'staff').toLowerCase();
    const subjects = role === 'admin'
      ? [...SUBJECTS_CATALOG]
      : (payload.allowedSubjects || []).filter((s) => SUBJECTS_CATALOG.includes(s));
    if (role !== 'admin' && !subjects.length) {
      throw new Error('Select at least one allowed subject for staff role');
    }
    const name = (payload.name || '').trim() || normEmail.split('@')[0];
    const parts = name.split(/\s+/).filter(Boolean);
    const initials = parts.length > 1 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : name.slice(0, 2).toUpperCase();
    const newUser = {
      id: `${role === 'admin' ? 'A' : 'T'}-TN-${Date.now().toString().slice(-4)}`,
      email: normEmail,
      password: payload.password,
      name,
      nameTamil: name,
      role,
      isAdmin: role === 'admin',
      department: role === 'admin' ? 'Administration' : `Department of ${subjects.join(', ')}`,
      allowedSubjects: subjects,
      classesAssigned: ['12-A', '12-B'],
      initials,
      isSystemProtected: false
    };
    users.push(newUser);
    saveMockUsers(users);
    return { status: 'created', user: stripPassword(newUser) };
  },

  async updateUser(email, payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson(`/admin/users/${encodeURIComponent(email)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        if (err.status && err.status < 500) throw err;
        console.warn('Live updateUser fallback:', err);
      }
    }

    const users = loadMockUsers();
    const normEmail = email.trim().toLowerCase();
    const idx = users.findIndex((u) => u.email.toLowerCase() === normEmail);
    if (idx === -1) throw new Error('User not found');
    const target = users[idx];
    const nextRole = (payload.role || target.role).toLowerCase();
    const nextSubjects = nextRole === 'admin'
      ? [...SUBJECTS_CATALOG]
      : (payload.allowedSubjects ?? target.allowedSubjects);
    if (nextRole !== 'admin' && (!nextSubjects || !nextSubjects.length)) {
      throw new Error('Staff account must have at least one allowed subject');
    }
    target.role = nextRole;
    target.isAdmin = nextRole === 'admin';
    if (payload.name?.trim()) target.name = payload.name.trim();
    if (payload.password?.trim()) target.password = payload.password.trim();
    target.allowedSubjects = [...nextSubjects];
    target.department = nextRole === 'admin' ? 'Administration' : `Department of ${nextSubjects.join(', ')}`;
    saveMockUsers(users);
    return { status: 'updated', user: stripPassword(target) };
  },

  async deleteUser(email) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson(`/admin/users/${encodeURIComponent(email)}`, {
          method: 'DELETE'
        });
      } catch (err) {
        if (err.status && err.status < 500) throw err;
        console.warn('Live deleteUser fallback:', err);
      }
    }

    const users = loadMockUsers();
    const normEmail = email.trim().toLowerCase();
    const target = users.find((u) => u.email.toLowerCase() === normEmail);
    if (!target) throw new Error('User not found');
    if (target.isSystemProtected || normEmail === 'admin@gmail.com') {
      throw new Error('Primary system administrator account cannot be deleted');
    }
    const next = users.filter((u) => u.email.toLowerCase() !== normEmail);
    saveMockUsers(next);
    return { status: 'deleted', email: normEmail };
  },

  async listPaperFormats() {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/papers/formats');
      } catch (err) {
        console.warn('Live listPaperFormats fallback:', err);
      }
    }
    const formats = loadMockFormats();
    return { total: formats.length, formats };
  },

  async uploadPaperFormat(file, targetRole, subject) {
    validateFormatExtension(file?.name);
    if (getApiMode() === 'live') {
      try {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('targetRole', targetRole || 'admin');
        fd.append('subject', subject || 'Physics');
        return await requestJson('/papers/formats/upload', {
          method: 'POST',
          body: fd
        });
      } catch (err) {
        if (err.status && err.status < 500) throw err;
        console.warn('Live uploadPaperFormat fallback:', err);
      }
    }

    const parsed = await parseFormatInBrowser(file, targetRole, subject);
    const formats = loadMockFormats().filter(
      (f) => !(f.targetRole.toLowerCase() === parsed.targetRole && f.subject.toLowerCase() === parsed.subject.toLowerCase())
    );
    formats.unshift(parsed);
    saveMockFormats(formats);
    return { status: 'uploaded', format: parsed };
  },

  async deletePaperFormat(formatId) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson(`/papers/formats/${encodeURIComponent(formatId)}`, {
          method: 'DELETE'
        });
      } catch (err) {
        if (err.status && err.status < 500) throw err;
        console.warn('Live deletePaperFormat fallback:', err);
      }
    }
    const formats = loadMockFormats().filter((f) => f.formatId !== formatId);
    saveMockFormats(formats);
    return { status: 'deleted', formatId };
  },

  async getSyllabus(classId = '12-A', subjectId = 'maths') {
    if (getApiMode() === 'live') {
      try {
        return await requestJson(`/syllabus/${encodeURIComponent(classId)}/${encodeURIComponent(subjectId)}`);
      } catch (err) {
        console.warn('Live API error, using mock syllabus:', err);
      }
    }
    return INITIAL_SYLLABUS_DATA;
  },

  async toggleProgressLock(payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/syllabus/lock/toggle', {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Live lock toggle fallback:', err);
      }
    }
    return { status: 'updated', ...payload };
  },

  async updateSubtopicStatus(payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/syllabus/subtopic/status', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Live subtopic update fallback:', err);
      }
    }
    return { status: 'success', ...payload };
  },

  async getResources(filters = {}) {
    if (getApiMode() === 'live') {
      try {
        const q = new URLSearchParams(filters).toString();
        return await requestJson(`/resources${q ? '?' + q : ''}`);
      } catch (err) {
        console.warn('Live resources fallback:', err);
      }
    }
    return RESOURCE_HUB_DATA;
  },

  async importResource(payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/resources/import', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Live import fallback:', err);
      }
    }
    return { status: 'queued_for_ocr', resourceId: `res-new-${Date.now().toString().slice(-4)}` };
  },

  async getQuestions(filters = {}) {
    if (getApiMode() === 'live') {
      try {
        const q = new URLSearchParams(filters).toString();
        return await requestJson(`/questions${q ? '?' + q : ''}`);
      } catch (err) {
        console.warn('Live questions fallback:', err);
      }
    }
    if (filters.subject) {
      return { questions: getSubjectQuestions(filters.subject, INITIAL_QUESTION_BANK_DATA) };
    }
    return { questions: INITIAL_QUESTION_BANK_DATA };
  },

  async addQuestion(payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/questions', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Live add question fallback:', err);
      }
    }
    const prefix = (SUBJECT_META[payload?.subject]?.codePrefix) || 'SUB';
    return { status: 'created', questionId: `Q-${prefix}-NEW-${Date.now().toString().slice(-4)}` };
  },

  async generatePaper(payload, taughtChaptersCount = 4) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/papers/generate', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        if (err.status === 403) throw err;
        console.warn('Live paper gen fallback:', err);
      }
    }
    const paper = buildSubjectMockPaper(
      payload.subject || 'Physics',
      payload,
      payload.useUploadedFormat !== false ? payload.uploadedFormat : null
    );
    paper.eligibleChaptersCount = taughtChaptersCount;
    return paper;
  },

  async approveEvaluation(evaluationId, payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson(`/evaluations/${encodeURIComponent(evaluationId)}/approve`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Live approve evaluation fallback:', err);
      }
    }
    return { status: 'approved', evaluationId, ...payload };
  },

  async generateRemedialDrill(payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/remedial/generate-drill', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Live remedial fallback:', err);
      }
    }
    const student = STUDENTS_DATA.find((s) => s.id === payload.studentId);
    return getSubjectRemedialDrill(
      payload.subject || 'Physics',
      payload.conceptTarget,
      student?.name || 'K. Vignesh'
    );
  },

  async getStudentDNA(studentId = 'STD-12A-14') {
    if (getApiMode() === 'live') {
      try {
        return await requestJson(`/students/${encodeURIComponent(studentId)}/learning-dna`);
      } catch (err) {
        console.warn('Live student DNA fallback:', err);
      }
    }
    return STUDENTS_DATA.find((s) => s.id === studentId) || STUDENTS_DATA[1];
  },

  async getEvaluations() {
    return ANSWER_EVALUATION_SAMPLES;
  },

  async getVocationalData() {
    return VOCATIONAL_MODULES_DATA;
  },

  async getDatasetStatus() {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/dataset/status');
      } catch (err) {
        console.warn('Live dataset status fallback:', err);
      }
    }
    return {
      status: 'ready',
      total_files_found: 35,
      files_ingested: 35,
      total_canonical_questions: 1562,
      repeated_questions_detected: 51,
      questions_with_diagrams: 73,
      needs_review_count: 17,
      questions_by_year: { '2021': 309, '2022': 299, '2023': 299, '2024': 293, '2025': 291 },
      questions_by_subject: {
        'Tamil': 63,
        'English': 63,
        'Physics': 186,
        'Chemistry': 187,
        'Mathematics': 75,
        'Commerce': 224,
        'Accountancy': 220,
        'Computer Science': 180,
        'Computer Applications': 181,
        'Automobile Technology': 183
      },
      questions_by_marks: { '1 Marks': 593, '2 Marks': 339, '3 Marks': 346, '5 Marks': 209 }
    };
  },

  async detectLiveBackend() {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1200);
      const res = await fetch(`${API_BASE_URL}/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        setApiMode('live');
        return 'live';
      }
    } catch {
      // backend not running locally
    }
    setApiMode('mock');
    return 'mock';
  },

  async verifySession() {
    const token = getAuthToken();
    if (!token) return false;
    try {
      const res = await requestJson('/auth/me');
      return Boolean(res?.user);
    } catch {
      return false;
    }
  },

  async exportPaperBlob(paper, format = 'pdf', includeAnswers = false) {
    const token = getAuthToken();
    const res = await fetch(
      `${API_BASE_URL}/papers/export/${format}?include_answers=${includeAnswers}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(paper)
      }
    );
    if (!res.ok) throw new Error(`Export failed (${res.status})`);
    return res.blob();
  },

  async regenerateQuestion(payload) {
    if (getApiMode() === 'live') {
      try {
        return await requestJson('/papers/regenerate-question', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Live regenerate question fallback:', err);
      }
    }
    const allPool = getSubjectQuestions(payload.subject || 'Physics');
    const marksFiltered = payload.marks ? allPool.filter((q) => q.marks === payload.marks) : allPool;
    const pool = marksFiltered.length ? marksFiltered : allPool;
    const currentId = String(payload.currentQuestionId || '');
    const candidates = pool.filter((q) => String(q.id || '') !== currentId);
    const selectionPool = candidates.length ? candidates : pool;
    const startIndex = Math.abs(Number(currentId) || 0) % selectionPool.length;
    const alt = selectionPool[startIndex] || selectionPool[0];
    return {
      status: 'success',
      replacementQuestion: {
        id: alt?.id || 'Q-MOCK-SWAP',
        no: Number(payload.currentQuestionId) || 1,
        textEn: alt?.questionEn || 'An alternative standard TN HSC examination question.',
        textTa: alt?.questionTa || 'மாற்று தமிழ்நாடு மேல்நிலை தேர்வு வினா.',
        marks: alt?.marks || 2,
        type: alt?.type || 'Short',
        options: alt?.options || [],
        chapter: alt?.chapterTitle || payload.subject || 'Core Syllabus',
        answer: alt?.answerKey || 'Verified solution step',
        markingScheme: alt?.rubric || []
      }
    };
  },

  getExportUrl(paperId, format = 'pdf', includeAnswers = false) {
    return `${API_BASE_URL}/papers/${encodeURIComponent(paperId)}/export/${format}?include_answers=${includeAnswers}`;
  },

  async testEndpoint(ep) {
    if (getApiMode() === 'live') {
      const resolvedPath = ep.path.replace(/:([a-zA-Z]+)/g, 'sample-id');
      const fullUrl = `${API_BASE_URL}${resolvedPath}`;
      try {
        const token = getAuthToken();
        const opts = {
          method: ep.method,
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        };
        if (ep.requestBody && (ep.method === 'POST' || ep.method === 'PUT')) {
          opts.body = JSON.stringify(ep.requestBody);
        }
        const res = await fetch(fullUrl, opts);
        const data = await res.json();
        return {
          status: res.status,
          statusText: res.statusText,
          source: 'Live Backend Server',
          data
        };
      } catch (err) {
        return {
          status: 'Connection Refused',
          error: err.message,
          hint: `Ensure backend is running at ${API_BASE_URL} and CORS allows origin ${window.location.origin}.`,
          simulatedFallback: ep.responseSample
        };
      }
    }
    return {
      status: 200,
      statusText: 'OK (Simulated Contract Response)',
      source: 'In-Browser Contract Engine',
      data: ep.responseSample
    };
  }
};
