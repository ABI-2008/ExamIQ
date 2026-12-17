import { SUBJECT_META } from '../data/subjectData.js';
import {
  appState,
  getAllowedClasses,
  isTabAllowed,
  setActiveTab,
  signOutSession,
  switchActiveSubject,
  t,
  triggerRender
} from '../state.js';
import { cloneTemplate, fillSelect, qs, setText } from '../utils/dom.js';

export const PRIMARY_NAV_ITEMS = [
  { id: 'dashboard', icon: 'home', labelEn: 'Home', labelTa: 'முகப்பு' },
  { id: 'teaching-progress', icon: 'menu_book', labelEn: 'Lessons', labelTa: 'பாடங்கள்', badgeType: 'lock' },
  { id: 'paper-generator', icon: 'description', labelEn: 'Make Paper', labelTa: 'வினாத்தாள்' },
  { id: 'marks-management', icon: 'fact_check', labelEn: 'Marks', labelTa: 'மதிப்பெண்', badgeType: 'pending' },
  { id: 'student-insights', icon: 'group', labelEn: 'Students', labelTa: 'மாணவர்கள்' }
];

export const NAV_GROUPS = [
  {
    key: 'tools',
    icon: 'apps',
    labelEn: 'More Class Tools',
    labelTa: 'கூடுதல் கருவிகள்',
    items: [
      { id: 'answer-evaluation', icon: 'rule', labelEn: 'Check Answer Sheets', labelTa: 'விடைத்தாள் மதிப்பீடு', badgeType: 'pending' },
      { id: 'question-bank', icon: 'inventory_2', labelEn: 'Question Bank', labelTa: 'வினா வங்கி' },
      { id: 'resource-hub', icon: 'library_books', labelEn: 'Study Guides', labelTa: 'கல்வி வளங்கள்' },
      { id: 'remedial-and-homework', icon: 'assignment_late', labelEn: 'Extra Practice', labelTa: 'கூடுதல் பயிற்சி' },
      { id: 'tests-and-assessments', icon: 'quiz', labelEn: 'Tests & Schedule', labelTa: 'தேர்வு அட்டவணை' },
      { id: 'reports-center', icon: 'monitoring', labelEn: 'Class Reports', labelTa: 'அறிக்கைகள்' },
      { id: 'vocational-module', icon: 'precision_manufacturing', labelEn: 'Vocational Module', labelTa: 'தொழிற்கல்வி பிரிவு' }
    ]
  },
  {
    key: 'system',
    icon: 'settings',
    labelEn: 'Administration',
    labelTa: 'நிர்வாகம்',
    items: [
      { id: 'admin-and-security', icon: 'admin_panel_settings', labelEn: 'Admin & Access', labelTa: 'நிர்வாகம் & அணுகல்' },
      { id: 'api-explorer', icon: 'api', labelEn: 'System API Info', labelTa: 'API விவரங்கள்' }
    ]
  }
];

export const NAV_ITEMS = [...PRIMARY_NAV_ITEMS, ...NAV_GROUPS.flatMap((g) => g.items)];

function createNavButton(item, nested = false) {
  const btn = cloneTemplate('tpl-sidebar-nav-item');
  const isActive = appState.activeTab === item.id;
  if (nested) btn.classList.add('nav-item-nested');
  if (isActive) btn.classList.add('active');
  btn.setAttribute('data-nav-tab', item.id);

  setText(btn, '[data-el="item-icon"]', item.icon);
  setText(btn, '[data-el="item-label"]', t(item.labelEn, item.labelTa));

  const badge = qs(btn, '[data-el="item-badge"]');
  if (item.badgeType === 'lock' && appState.progressLockActive) {
    badge.hidden = false;
    badge.className = 'badge badge-secondary';
    badge.textContent = 'LOCK';
  } else if (item.badgeType === 'pending' && appState.pendingEvalCount > 0) {
    badge.hidden = false;
    badge.className = 'badge badge-tertiary';
    badge.textContent = String(appState.pendingEvalCount);
  }
  return btn;
}

export function renderSidebar() {
  const root = cloneTemplate('tpl-sidebar');
  const backdrop = qs(root, '#sidebar-backdrop');
  const aside = qs(root, '.sidebar');

  if (appState.mobileSidebarOpen) {
    backdrop?.classList.add('open');
    aside?.classList.add('open');
  }

  setText(root, '[data-el="brand-sub"]', t('School Portal', 'பள்ளி ஆசிரியர் தளம்'));

  const allowedClasses = getAllowedClasses();
  fillSelect(
    qs(root, '#sidebar-class-select'),
    allowedClasses.map((c) => ({ value: c.id, label: c.name })),
    appState.currentClass.id
  );

  // Active Subject Selector (Allotted subjects only)
  const allowed = appState.allowedSubjects || ['Physics'];
  const subSel = qs(root, '#sidebar-subject-select');
  const subLocked = qs(root, '#sidebar-subject-locked');
  const subIcon = qs(root, '[data-el="subject-lock-icon"]');
  if (appState.isAdmin || allowed.length > 1) {
    if (subSel) {
      subSel.hidden = false;
      fillSelect(
        subSel,
        allowed.map((s) => {
          const m = SUBJECT_META[s];
          return { value: s, label: m ? `${s} (${m.tamil})` : s };
        }),
        appState.activeSubject
      );
    }
    if (subLocked) subLocked.hidden = true;
    if (subIcon) subIcon.textContent = 'menu_book';
  } else {
    if (subSel) subSel.hidden = true;
    if (subLocked) {
      subLocked.hidden = false;
      const m = SUBJECT_META[allowed[0]];
      subLocked.textContent = m ? `${allowed[0]} • ${m.tamil}` : allowed[0];
    }
    if (subIcon) subIcon.textContent = 'lock';
  }
  setText(root, '[data-el="role-badge"]', appState.isAdmin ? 'ADMIN' : 'STAFF');

  const primarySlot = qs(root, '[data-el="primary-nav-slot"]');
  PRIMARY_NAV_ITEMS.filter((item) => isTabAllowed(item.id)).forEach((item) => {
    primarySlot?.appendChild(createNavButton(item, false));
  });

  const secondaryActive = NAV_GROUPS.some((g) => g.items.some((it) => it.id === appState.activeTab));
  const showMore = Boolean(appState.sidebarMoreOpen || secondaryActive);
  setText(root, '[data-el="more-tools-label"]', t('More Tools', 'மேலும் கருவிகள்'));
  setText(root, '[data-el="more-tools-chevron"]', showMore ? 'expand_less' : 'expand_more');

  const groupsSlot = qs(root, '[data-el="groups-slot"]');
  if (groupsSlot) {
    groupsSlot.hidden = !showMore;
    if (showMore) {
      NAV_GROUPS.forEach((group) => {
        const visibleItems = group.items.filter((item) => isTabAllowed(item.id));
        if (!visibleItems.length) return;

        const grp = cloneTemplate('tpl-sidebar-group');
        setText(grp, '[data-el="group-label"]', t(group.labelEn, group.labelTa));

        const itemsWrap = qs(grp, '[data-el="group-items"]');
        visibleItems.forEach((item) => itemsWrap.appendChild(createNavButton(item, true)));
        groupsSlot.appendChild(grp);
      });
    }
  }

  setText(root, '[data-el="signout-label"]', t('Sign Out', 'வெளியேறு'));

  return root;
}

export function bindSidebarEvents() {
  document.getElementById('sidebar-backdrop')?.addEventListener('click', () => {
    appState.mobileSidebarOpen = false;
    triggerRender();
  });

  document.getElementById('sidebar-class-select')?.addEventListener('change', (e) => {
    const found = getAllowedClasses().find((c) => c.id === e.target.value);
    if (found) {
      appState.currentClass = found;
      triggerRender();
    }
  });

  document.getElementById('sidebar-subject-select')?.addEventListener('change', (e) => {
    switchActiveSubject(e.target.value);
  });

  document.getElementById('btn-sidebar-more')?.addEventListener('click', () => {
    appState.sidebarMoreOpen = !appState.sidebarMoreOpen;
    triggerRender();
  });

  document.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setActiveTab(btn.getAttribute('data-nav-tab'));
    });
  });

  document.getElementById('btn-signout')?.addEventListener('click', () => {
    signOutSession();
  });
}
