// Central Application State Store & Shared Utilities

import {
  SCHOOL_DATA,
  INITIAL_SYLLABUS_DATA,
  INITIAL_QUESTION_BANK_DATA,
  RESOURCE_HUB_DATA,
  INITIAL_ASSESSMENTS,
  INITIAL_MARKS_LEDGER,
  ANSWER_EVALUATION_SAMPLES,
  STUDENTS_DATA
} from './data/mockData.js';
import {
  SUBJECTS_CATALOG,
  SUBJECT_META,
  buildChaptersForSubject,
  getSubjectAssessments,
  getSubjectDashboardData,
  getSubjectDashboardMetrics,
  getSubjectEvaluationSample,
  getSubjectQuestions,
  getSubjectResources
} from './data/subjectData.js';
import { getApiMode, setApiMode } from './api/client.js';
import { API_ENDPOINTS } from './api/endpoints.js';
import { clearChildren, cloneTemplate, qs, setText } from './utils/dom.js';

const clone = (obj) => JSON.parse(JSON.stringify(obj));

export const TAB_GROUP_MAP = {
  dashboard: null,
  'teaching-progress': 'curriculum',
  'resource-hub': 'curriculum',
  'question-bank': 'curriculum',
  'paper-generator': 'exams',
  'tests-and-assessments': 'exams',
  'answer-evaluation': 'exams',
  'marks-management': 'exams',
  'student-insights': 'intelligence',
  'remedial-and-homework': 'intelligence',
  'vocational-module': 'intelligence',
  'reports-center': 'system',
  'admin-and-security': 'system',
  'api-explorer': 'system'
};

export const appState = {
  isLoggedIn: false,
  currentRole: 'admin',
  isAdmin: true,
  currentUser: {
    id: 'A-TN-ADMIN-01',
    email: 'admin@gmail.com',
    name: 'Dr. K. Arulmozhi',
    nameTamil: 'முனைவர் கே. அருள்மொழி',
    role: 'admin',
    isAdmin: true,
    allowedSubjects: [...SUBJECTS_CATALOG],
    initials: 'KA'
  },
  allowedSubjects: [...SUBJECTS_CATALOG],
  activeSubject: 'Physics',
  activeTab: 'dashboard',
  language: localStorage.getItem('app-language') === 'ta' ? 'ta' : 'en',
  currentSchool: SCHOOL_DATA.schools[0],
  currentClass: SCHOOL_DATA.classes[0],
  progressLockActive: true,
  enrichmentPreview: false,
  apiMode: getApiMode(),
  searchModalOpen: false,
  notificationsOpen: false,
  headerMenuOpen: null,
  mobileSidebarOpen: false,
  sidebarMoreOpen: false,
  selectedPaperPreset: 'mid',
  sidebarOpenGroups: {
    curriculum: true,
    exams: false,
    intelligence: false,
    system: false
  },
  toasts: [],
  pendingEvalCount: 12,
  lockedPaperQuestions: [],
  pinnedQuestions: [],
  paperVariantOffsets: {},
  syllabusBySubject: {},
  marksAssessmentId: null,
  sessionEpoch: 0,

  // Persistent domain state across views
  notifications: [
    {
      id: 1,
      title: 'New DGE Answer Keys Indexed',
      desc: 'March 2024 Public Examination rubrics ready for evaluation.',
      time: '10m ago',
      unread: true
    },
    {
      id: 2,
      title: 'Progress Lock Verification Reminder',
      desc: 'Term 2 cutoff in 4 days. 2 topics pending sign-off.',
      time: '1h ago',
      unread: true
    },
    {
      id: 3,
      title: 'Evaluation Queue Alert',
      desc: '12 handwritten answer sheets waiting for teacher review.',
      time: '3h ago',
      unread: false
    }
  ],
  chapters: clone(INITIAL_SYLLABUS_DATA),
  expandedChapter: 1,
  questions: clone(INITIAL_QUESTION_BANK_DATA),
  expandedQuestion: INITIAL_QUESTION_BANK_DATA[0].id,
  resources: clone(RESOURCE_HUB_DATA.resources),
  assessments: clone(INITIAL_ASSESSMENTS),
  marksLedger: clone(INITIAL_MARKS_LEDGER),
  evaluations: clone(ANSWER_EVALUATION_SAMPLES),
  selectedStudentId: STUDENTS_DATA[1].id,

  // View-local state preserved cleanly
  dashboardRecs: [
    {
      id: 1,
      type: 'critical',
      badge: 'Critical Diagnostic Alert • Unit Test 2',
      chapter: 'Ch 1: Matrices',
      title: '38% students struggled with Question 17 (Inverse by Adjoint Method)',
      evidence: '18 of 46 students dropped marks specifically on the cofactor matrix transposition calculation (A_ij sign convention in Step 2).',
      plan: 'Generate a targeted 5-question micro-remedial drill (15 min) and schedule a 20-min concept revision in Period 3 tomorrow.'
    },
    {
      id: 2,
      type: 'pacing',
      badge: 'Pacing Risk • Half-Yearly Cutoff',
      chapter: 'Ch 7: Diff Calc',
      title: 'Differential Calculus (Chapter 7) is 2 lectures behind board schedule',
      evidence: 'State Board milestone requires completion of Tangents, Normals & Mean Value Theorems by Friday to maintain alignment with district common tests.',
      plan: 'Auto-adjust weekly homework plan to integrate 6 Tangents & Normals practice problems directly from the March 2023 TN Public Exam bank.'
    }
  ],
  dashboardTopicFilter: 'all',

  paperConfig: {
    title: 'Class 12 Mid-Term Assessment — Physics',
    subject: 'Physics',
    totalMarks: 70,
    durationMinutes: 180,
    language: 'bilingual',
    bookBackRatio: 60,
    includePublicExamQuestions: true,
    useUploadedFormat: true
  },
  generatedPaper: null,
  paperFormats: [],
  managedUsers: [],
  paperPreviewTab: 'paper',
  paperGenerating: false,
  paperGenerationStep: 0,
  datasetStatus: null,
  datasetStatusLoading: false,

  selectedEndpointIdx: 0,
  apiCategory: 'All',
  apiSnippetTab: 'curl',
  apiTestResult: null,
  apiTesting: false,

  remedialConcept: 'Cofactor Matrix Sign Transposition (18 students)',
  generatedDrill: null,
  remedialGenerating: false,

  selectedTradeCode: '452',
  reportType: 'class-summary'
};

let renderCallback = null;
export const registerRenderer = (fn) => {
  renderCallback = fn;
};

export const triggerRender = () => {
  if (renderCallback) renderCallback();
};

export const setLanguage = (lang) => {
  appState.language = lang === 'ta' ? 'ta' : 'en';
  appState.headerMenuOpen = null;
  document.documentElement.lang = appState.language;
  localStorage.setItem('app-language', appState.language);
  showToast(lang === 'ta' ? 'மொழி தமிழாக மாற்றப்பட்டது' : 'Language switched to English', 'info');
  triggerRender();
};

export const switchApiMode = (mode) => {
  setApiMode(mode);
  appState.apiMode = mode;
  appState.headerMenuOpen = null;
  showToast(`Switched API mode to: ${mode.toUpperCase()}`, 'info');
  triggerRender();
};

export function isTabAllowed(tabId) {
  if (!appState.isAdmin && (tabId === 'admin-and-security' || tabId === 'api-explorer')) {
    return false;
  }
  if (!appState.isAdmin && tabId === 'vocational-module' && !(appState.allowedSubjects || []).includes('Automobile Technology')) {
    return false;
  }
  return true;
}

export function getAllowedClasses() {
  if (appState.isAdmin) return SCHOOL_DATA.classes;
  const assigned = appState.currentUser?.classesAssigned;
  if (Array.isArray(assigned) && assigned.length) {
    const filtered = SCHOOL_DATA.classes.filter((c) => assigned.includes(c.id));
    if (filtered.length) return filtered;
  }
  return SCHOOL_DATA.classes;
}

export const setActiveTab = (tabId) => {
  if (!isTabAllowed(tabId)) {
    showToast('Access restricted for your assigned role & subject', 'warning');
    appState.activeTab = 'dashboard';
    triggerRender();
    return;
  }
  const changed = appState.activeTab !== tabId;
  appState.activeTab = tabId;
  appState.mobileSidebarOpen = false;
  appState.notificationsOpen = false;
  appState.headerMenuOpen = null;
  const primaryTabs = ['dashboard', 'teaching-progress', 'paper-generator', 'marks-management', 'student-insights'];
  if (!primaryTabs.includes(tabId)) {
    appState.sidebarMoreOpen = true;
  }
  const groupKey = TAB_GROUP_MAP[tabId];
  if (groupKey) {
    appState.sidebarOpenGroups[groupKey] = true;
  }
  triggerRender();
  if (changed) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

export function syncSubjectWorkspace(subject) {
  if (appState.activeSubject && Array.isArray(appState.chapters) && appState.chapters.length) {
    appState.syllabusBySubject[appState.activeSubject] = clone(appState.chapters);
  }
  const chosen = SUBJECTS_CATALOG.includes(subject) ? subject : (appState.allowedSubjects[0] || 'Physics');
  const meta = SUBJECT_META[chosen] || SUBJECT_META.Physics;
  const dash = getSubjectDashboardData(chosen);
  const metrics = getSubjectDashboardMetrics(chosen);

  appState.activeSubject = chosen;
  appState.chapters = appState.syllabusBySubject[chosen]
    ? clone(appState.syllabusBySubject[chosen])
    : clone(buildChaptersForSubject(chosen, INITIAL_SYLLABUS_DATA));
  appState.expandedChapter = appState.chapters[0]?.chapterId || 1;
  appState.questions = clone(getSubjectQuestions(chosen, INITIAL_QUESTION_BANK_DATA));
  appState.expandedQuestion = appState.questions[0]?.id || null;
  appState.resources = clone(getSubjectResources(chosen));
  appState.assessments = clone(getSubjectAssessments(chosen));
  appState.marksAssessmentId = appState.assessments[0]?.id || 'UT1';
  appState.evaluations = [clone(getSubjectEvaluationSample(chosen, ANSWER_EVALUATION_SAMPLES[0]))];
  appState.dashboardRecs = clone(dash.recs);
  appState.dashboardTopicFilter = 'all';
  appState.remedialConcept = dash.remedialConcepts[0] || `${chosen} Core Concept`;
  appState.pendingEvalCount = metrics.pendingEval ?? 9;
  appState.generatedDrill = null;
  appState.generatedPaper = null;
  appState.lockedPaperQuestions = [];
  appState.pinnedQuestions = [];

  const allowedClasses = getAllowedClasses();
  const targetClass = allowedClasses.find((c) => c.id === meta.defaultClass) || allowedClasses[0] || SCHOOL_DATA.classes[0];
  appState.currentClass = targetClass;

  appState.paperConfig = {
    ...appState.paperConfig,
    subject: chosen,
    title: `Class 12 Examination — ${chosen}`,
    totalMarks: meta.defaultMarks,
    durationMinutes: meta.defaultDuration,
    language: chosen === 'Tamil' ? 'ta' : chosen === 'English' ? 'en' : 'bilingual'
  };
}

export function switchActiveSubject(subject) {
  if (!appState.isAdmin && !appState.allowedSubjects.includes(subject)) {
    showToast(`Access denied: ${subject} is not allotted to your account`, 'error');
    return;
  }
  syncSubjectWorkspace(subject);
  showToast(`Switched active subject workspace to ${subject}`, 'info');
  triggerRender();
}

export function applyUserSession(user, { persist = true } = {}) {
  const isAdmin = user?.role === 'admin' || Boolean(user?.isAdmin);
  const allowed = isAdmin
    ? [...SUBJECTS_CATALOG]
    : (Array.isArray(user?.allowedSubjects) && user.allowedSubjects.length ? [...user.allowedSubjects] : ['Physics']);

  appState.currentUser = {
    ...user,
    isAdmin,
    allowedSubjects: allowed
  };
  appState.currentRole = user?.role || (isAdmin ? 'admin' : 'staff');
  appState.isAdmin = isAdmin;
  appState.allowedSubjects = allowed;
  appState.isLoggedIn = true;
  appState.activeTab = 'dashboard';
  appState.sessionEpoch += 1;
  appState.syllabusBySubject = {};
  appState.sidebarOpenGroups = {
    curriculum: true,
    exams: false,
    intelligence: false,
    system: false
  };
  appState.selectedTradeCode = allowed.includes('Automobile Technology') ? '454' : '452';

  syncSubjectWorkspace(allowed[0]);
  if (persist) {
    try {
      sessionStorage.setItem('examiq_session_user', JSON.stringify(appState.currentUser));
    } catch {
      // ignore storage quota errors
    }
  }
}

export function restoreUserSession() {
  try {
    const raw = sessionStorage.getItem('examiq_session_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.email) {
        applyUserSession(parsed, { persist: false });
        return true;
      }
    }
  } catch {
    // ignore invalid session payload
  }
  return false;
}

export function signOutSession() {
  appState.isLoggedIn = false;
  appState.headerMenuOpen = null;
  appState.notificationsOpen = false;
  appState.generatedPaper = null;
  appState.generatedDrill = null;
  appState.paperFormats = [];
  appState.managedUsers = [];
  appState.lockedPaperQuestions = [];
  appState.pinnedQuestions = [];
  appState.syllabusBySubject = {};
  appState.chapters = clone(INITIAL_SYLLABUS_DATA);
  appState.questions = clone(INITIAL_QUESTION_BANK_DATA);
  appState.resources = clone(RESOURCE_HUB_DATA.resources);
  appState.assessments = clone(INITIAL_ASSESSMENTS);
  appState.marksLedger = clone(INITIAL_MARKS_LEDGER);
  appState.evaluations = clone(ANSWER_EVALUATION_SAMPLES);
  appState.datasetStatus = null;
  appState.apiTestResult = null;
  appState.selectedEndpointIdx = 0;
  appState.selectedStudentId = STUDENTS_DATA[1].id;
  appState.activeTab = 'dashboard';
  appState.sessionEpoch += 1;
  appState.sidebarOpenGroups = {
    curriculum: true,
    exams: false,
    intelligence: false,
    system: false
  };
  localStorage.removeItem('examiq_auth_token');
  try {
    sessionStorage.removeItem('examiq_session_user');
  } catch {
    // ignore
  }
  triggerRender();
}

export function getActiveUploadedFormat(subject) {
  const formats = appState.paperFormats || [];
  const email = (appState.currentUser?.email || '').toLowerCase();
  const role = (appState.currentRole || '').toLowerCase();
  const subj = (subject || appState.activeSubject || '').toLowerCase();

  const order = appState.isAdmin
    ? [
        [email, subj],
        ['admin', subj],
        [email, 'all'],
        ['admin', 'all']
      ]
    : [
        [email, subj],
        [role, subj],
        [role === 'teacher' ? 'staff' : role, subj],
        [email, 'all'],
        [role, 'all'],
        ['staff', 'all']
      ];

  for (const [r, s] of order) {
    if (!r) continue;
    const found = formats.find(
      (f) => (f.targetRole || '').toLowerCase() === r && (f.subject || '').toLowerCase() === s
    );
    if (found) return found;
  }
  return null;
}

export const showToast = (message, type = 'success', duration = 3500) => {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  appState.toasts.push({ id, message, type });
  renderToasts();
  setTimeout(() => {
    appState.toasts = appState.toasts.filter((t) => String(t.id) !== String(id));
    renderToasts();
  }, duration);
};

export const renderToasts = () => {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const iconNames = {
    success: 'check_circle',
    error: 'error',
    info: 'info',
    warning: 'warning'
  };

  clearChildren(root);
  const frag = document.createDocumentFragment();
  appState.toasts.forEach((toast) => {
    const el = cloneTemplate('tpl-toast');
    el.classList.add(`toast-${toast.type}`);
    setText(el, '[data-el="toast-icon"]', iconNames[toast.type] || 'info');
    setText(el, '[data-el="toast-msg"]', toast.message);
    qs(el, '[data-dismiss-toast]')?.addEventListener('click', () => {
      appState.toasts = appState.toasts.filter((t) => String(t.id) !== String(toast.id));
      renderToasts();
    });
    frag.appendChild(el);
  });
  root.appendChild(frag);
};

export const escapeHtml = (value) => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const t = (en, ta) => (appState.language === 'ta' ? ta : en);

export const getSelectedEndpoint = () => API_ENDPOINTS[appState.selectedEndpointIdx] || API_ENDPOINTS[0];
