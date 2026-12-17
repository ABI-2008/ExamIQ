import { SUBJECT_META, getSubjectDashboardMetrics } from '../data/subjectData.js';
import { appState, setActiveTab, showToast, t, triggerRender } from '../state.js';
import { cloneTemplate, qs, setText } from '../utils/dom.js';

function getPaperPresets(subjMeta) {
  const fullMarks = subjMeta?.defaultMarks || 90;
  const fullDuration = subjMeta?.defaultDuration || 180;
  return [
    {
      id: 'slip',
      icon: 'article',
      nameEn: 'Quick Slip Test',
      nameTa: 'விரைவு சிறு தேர்வு',
      marks: 25,
      duration: 45,
      chip: '25m'
    },
    {
      id: 'mid',
      icon: 'description',
      nameEn: 'Mid-Term Paper',
      nameTa: 'இடைப்பருவத் தேர்வு',
      marks: 50,
      duration: 90,
      chip: '50m'
    },
    {
      id: 'full',
      icon: 'menu_book',
      nameEn: 'Full Exam',
      nameTa: 'முழுத் தேர்வு',
      marks: fullMarks,
      duration: fullDuration,
      chip: `${fullMarks}m`
    }
  ];
}

export function renderDashboardView() {
  const root = cloneTemplate('tpl-dashboard');
  const activeSubj = appState.activeSubject || 'Physics';
  const subjMeta = SUBJECT_META[activeSubj] || SUBJECT_META.Physics;
  const metrics = getSubjectDashboardMetrics(activeSubj);
  const chapters = appState.chapters || [];

  const totalTopics = chapters.reduce((acc, c) => acc + (c.subtopics?.length || 0), 0);
  const completedTopics = chapters.reduce(
    (acc, c) => acc + (c.subtopics || []).filter((s) => s.status === 'completed' || s.status === 'revised').length,
    0
  );
  const completedChapters = chapters.filter(
    (c) => (c.subtopics || []).length > 0 && c.subtopics.every((s) => s.status === 'completed' || s.status === 'revised')
  ).length;
  const coveragePct = totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0;

  setText(
    root,
    '[data-el="dash-subj-pill"]',
    subjMeta.tamil ? `${activeSubj} (${subjMeta.tamil}) • ${appState.currentClass.name}` : `${activeSubj} • ${appState.currentClass.name}`
  );
  setText(
    root,
    '[data-el="dash-lock-pill"]',
    appState.progressLockActive
      ? t('Only Taught Lessons Used', 'கற்பித்த பாடங்கள் மட்டும்')
      : t('All Lessons Unlocked', 'அனைத்து பாடங்களும் திறந்தவை')
  );

  setText(
    root,
    '[data-el="hero-title"]',
    t('Guided Flow: Teacher Dashboard', 'வழிகாட்டப்பட்ட ஆசிரியர் பலகை')
  );
  setText(
    root,
    '[data-el="hero-subtitle"]',
    t(
      `Follow these 3 simple steps for ${activeSubj}: check your lessons, make a question paper, and enter marks.`,
      `${subjMeta.tamil || activeSubj} பாடத்திற்கு இந்த 3 எளிய படிகளைப் பின்பற்றவும்.`
    )
  );
  setText(
    root,
    '[data-el="role-scope-badge"]',
    appState.isAdmin
      ? t(`Admin View • Switching across ${appState.allowedSubjects.length} subjects`, `நிர்வாக பார்வை • ${appState.allowedSubjects.length} பாடங்கள்`)
      : t(`${activeSubj} Staff Workspace`, `${subjMeta.tamil || activeSubj} ஆசிரியர் பகுதி`)
  );

  // Step 1: Check Your Lessons
  setText(root, '[data-el="step1-title"]', t('1. Check Your Lessons', '1. பாடங்களைச் சரிபார்க்கவும்'));
  setText(
    root,
    '[data-el="step1-badge"]',
    t(`${completedChapters} of ${chapters.length} Units Taught (${coveragePct}%)`, `${completedChapters} / ${chapters.length} அலகுகள் (${coveragePct}%)`)
  );
  setText(
    root,
    '[data-el="step1-sub"]',
    t(`${completedTopics} of ${totalTopics} topics completed for ${activeSubj}.`, `${activeSubj} பாடத்தில் ${completedTopics} / ${totalTopics} தலைப்புகள் முடிந்துள்ளன.`)
  );
  setText(root, '[data-el="step1-btn"]', t('Edit Lessons', 'பாடங்களை மாற்று'));

  const step1Bar = qs(root, '[data-el="step1-bar"]');
  if (step1Bar) step1Bar.style.width = `${coveragePct}%`;

  const unitsWrap = qs(root, '[data-el="step1-units"]');
  chapters.slice(0, 3).forEach((ch) => {
    const subs = ch.subtopics || [];
    const doneCount = subs.filter((s) => s.status === 'completed' || s.status === 'revised').length;
    const isDone = subs.length > 0 && doneCount === subs.length;
    const inProg = !isDone && doneCount > 0;

    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `unit-pill ${isDone ? 'done' : inProg ? 'progress' : ''}`;
    pill.setAttribute('data-dash-chapter', String(ch.chapterId));
    pill.title = ch.title;

    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined';
    icon.style.cssText = 'font-size:0.95rem;flex-shrink:0;';
    icon.textContent = isDone ? 'check_circle' : inProg ? 'schedule' : 'radio_button_unchecked';

    const label = document.createElement('span');
    label.className = 'unit-pill-text';
    label.textContent = isDone
      ? `${ch.title} ✓`
      : inProg
        ? `${ch.title} (${t('In Progress', 'நடைபெறுகிறது')})`
        : ch.title;

    pill.appendChild(icon);
    pill.appendChild(label);
    unitsWrap?.appendChild(pill);
  });

  // Step 2: Generate Question Paper
  setText(root, '[data-el="step2-title"]', t('2. Generate Question Paper', '2. வினாத்தாள் உருவாக்கவும்'));
  setText(root, '[data-el="step2-badge"]', t('Current Focus', 'முதன்மை படி'));
  setText(
    root,
    '[data-el="step2-sub"]',
    t(
      `Pick a test size for ${activeSubj} and generate a ready-to-print paper.`,
      `${subjMeta.tamil || activeSubj} தேர்வு அளவைத் தேர்ந்தெடுத்து வினாத்தாள் உருவாக்கவும்.`
    )
  );
  setText(root, '[data-el="step2-btn"]', t('Generate Paper Now', 'வினாத்தாள் உருவாக்கு'));

  const presets = getPaperPresets(subjMeta);
  const selectedId = appState.selectedPaperPreset || 'mid';
  const presetGrid = qs(root, '[data-el="preset-grid"]');
  presets.forEach((p) => {
    const tile = cloneTemplate('tpl-guided-preset');
    tile.setAttribute('data-preset-id', p.id);
    if (p.id === selectedId) tile.classList.add('selected');
    setText(tile, '[data-el="preset-icon"]', p.icon);
    setText(tile, '[data-el="preset-name"]', t(p.nameEn, p.nameTa));
    setText(tile, '[data-el="preset-marks"]', t(`${p.marks} Marks • ${p.duration} mins`, `${p.marks} மதிப்பெண்`));
    setText(tile, '[data-el="preset-chip"]', p.chip);
    presetGrid?.appendChild(tile);
  });

  // Step 3: Marks & Extra Help
  setText(root, '[data-el="step3-title"]', t('3. Marks & Extra Help', '3. மதிப்பெண் & கூடுதல் உதவி'));
  setText(
    root,
    '[data-el="step3-sub"]',
    t(
      `Post-exam grading, class marks entry, and practice notes for ${activeSubj}.`,
      `மதிப்பெண் பதிவு மற்றும் மாணவர் பயிற்சிக் குறிப்புகள்.`
    )
  );
  setText(root, '[data-el="step3-marks-btn"]', t('Open Marks', 'மதிப்பெண் திற'));
  setText(root, '[data-el="step3-notes-btn"]', t('View Practice Notes', 'பயிற்சி குறிப்புகள்'));
  setText(
    root,
    '[data-el="step3-pending-pill"]',
    t(`${appState.pendingEvalCount} Answer Sheets Pending`, `${appState.pendingEvalCount} விடைத்தாள்கள் நிலுவை`)
  );
  setText(
    root,
    '[data-el="step3-students-pill"]',
    t(`${metrics.priorityCount} Students Need Revision`, `${metrics.priorityCount} மாணவர்களுக்கு பயிற்சி தேவை`)
  );
  setText(root, '[data-el="step3-qbank-pill"]', t(`${activeSubj} Question Bank`, `${activeSubj} வினா வங்கி`));
  setText(root, '[data-el="step3-guides-pill"]', t('Study Guides', 'கல்வி வளங்கள்'));

  return root;
}

export function bindDashboardEvents() {
  document.querySelectorAll('[data-dash-go]').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.getAttribute('data-dash-go')));
  });

  document.querySelectorAll('[data-dash-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.expandedChapter = Number(btn.getAttribute('data-dash-chapter')) || 1;
      setActiveTab('teaching-progress');
    });
  });

  document.querySelectorAll('[data-preset-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.selectedPaperPreset = btn.getAttribute('data-preset-id');
      triggerRender();
    });
  });

  document.getElementById('btn-guided-generate')?.addEventListener('click', () => {
    const activeSubj = appState.activeSubject || 'Physics';
    const subjMeta = SUBJECT_META[activeSubj] || SUBJECT_META.Physics;
    const presets = getPaperPresets(subjMeta);
    const chosen = presets.find((p) => p.id === (appState.selectedPaperPreset || 'mid')) || presets[1];
    appState.paperConfig = {
      ...appState.paperConfig,
      subject: activeSubj,
      title: `Class 12 ${chosen.nameEn} — ${activeSubj}`,
      totalMarks: chosen.marks,
      durationMinutes: chosen.duration
    };
    showToast(t(`Opening ${activeSubj} Paper Maker (${chosen.marks} Marks)`, `${activeSubj} வினாத்தாள் (${chosen.marks} மதிப்பெண்)`), 'info');
    setActiveTab('paper-generator');
  });
}
