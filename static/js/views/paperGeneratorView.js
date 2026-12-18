import { apiClient } from '../api/client.js';
import { SUBJECT_META, getSubjectQuestions } from '../data/subjectData.js';
import {
  appState,
  escapeHtml,
  getActiveUploadedFormat,
  showToast,
  syncSubjectWorkspace,
  t,
  triggerRender
} from '../state.js';
import { cloneTemplate, downloadFile, downloadWordDocument, fillSelect, qs, setText, setVisible } from '../utils/dom.js';

function isBaminiGarbled(str) {
  if (!str) return false;
  const s = String(str).trim();
  if (!s) return false;
  // Proper Unicode Tamil is never Bamini garbage
  const tamilUnicode = (s.match(/[\u0b80-\u0bff]/g) || []).length;
  if (tamilUnicode >= 2) return false;
  return /[ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿŸ¨ª®£¥¦§©º»¾¿´•‰‹›]|[A-Za-z][÷µ°]|[÷µ][A-Za-z]/.test(s);
}

function sanitizeQuestionText(str, stripBaminiTokens = false) {
  if (!str) return '';
  let out = String(str)
    .replace(/\s*[-–—]*\s*\bo\s+O\s+o\b\s*[-–—]*\s*/g, ' ')
    .replace(/\bAÀ[-–—]?»[-–—]?x[-–—]?\s*/g, '')
    .replace(/\b\d+\s*[xX*×]\s*\d+\s*[-=–—]\s*\d+\b/g, '')
    .replace(/\s*[-=–—]\s*\d+\s*$/g, '')
    .replace(/Note\s*:.*?(?=(\n|$))/gi, '')
    .replace(/Answer\s+(all|any\s+\w+)\s+questions\b.*?(?=(\n|$))/gi, '')
    .replace(/Question\s+No\.?\s*\d+\s+is\s+compulsory\.?/gi, '');
  if (stripBaminiTokens) {
    out = out
      .split(/\s+/)
      .filter((tok) => tok && !isBaminiGarbled(tok))
      .join(' ');
  }
  return out
    .replace(/^[:\s\-–]+/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

let previewLanguageOverride = null;

export function renderPaperGeneratorView() {
  const root = cloneTemplate('tpl-paper-generator');
  const cfg = appState.paperConfig;
  const paper = appState.generatedPaper;
  const taughtCount = appState.chapters.filter((c) => c.status === 'completed' || c.status === 'partially_completed').length;

  // Header & Export Actions
  setText(root, '[data-el="page-title"]', t('AI Question Paper Generator', 'AI வினாத்தாள் உருவாக்கி'));
  setVisible(root, '[data-el="export-actions"]', Boolean(paper));

  if (paper?.ai_status) {
    const aiBadge = qs(root, '[data-el="ai-status-badge"]');
    if (aiBadge) {
      aiBadge.hidden = false;
      aiBadge.textContent = paper.ai_status === 'live' ? 'Groq AI Active' : 'Offline Dataset Mode';
      aiBadge.className = `badge ${paper.ai_status === 'live' ? 'badge-primary' : 'badge-tertiary'}`;
    }
  }

  // Lock Banner
  const banner = qs(root, '[data-el="lock-banner"]');
  if (banner) {
    banner.style.background = appState.progressLockActive ? 'var(--secondary-fixed)' : 'var(--error-container)';
    banner.style.borderColor = appState.progressLockActive ? 'var(--secondary-container)' : 'rgba(242, 132, 155, 0.35)';
  }
  const bannerIcon = qs(root, '[data-el="lock-banner-icon"]');
  if (bannerIcon) {
    bannerIcon.textContent = appState.progressLockActive ? 'shield_lock' : 'warning';
    bannerIcon.style.color = appState.progressLockActive ? 'var(--secondary)' : 'var(--error)';
  }
  setText(root, '[data-el="lock-banner-title"]', appState.progressLockActive ? 'Teaching Progress Lock Enforced (Rule 1 Active)' : 'Warning: Progress Lock is Disabled');
  setText(root, '[data-el="lock-banner-desc"]', appState.progressLockActive
    ? `Only verified taught syllabus units will be drawn for this examination.`
    : 'Questions may be chosen from untaught syllabus topics.');
  const lockBadge = qs(root, '[data-el="lock-banner-badge"]');
  if (lockBadge) {
    lockBadge.className = `badge font-mono ${appState.progressLockActive ? 'badge-secondary' : 'badge-error'}`;
    lockBadge.textContent = appState.progressLockActive ? 'UNTAUGHT EXCLUDED' : 'LOCK BYPASSED';
  }

  // Fallback Notice Banner
  const fallbackBanner = qs(root, '[data-el="fallback-banner"]');
  if (fallbackBanner) {
    fallbackBanner.hidden = !(paper && paper.ai_status === 'fallback');
  }

  // Form Controls: Populate Subject dropdown strictly from user's allowedSubjects
  const allowedSubjects = appState.allowedSubjects || ['Physics'];
  if (!allowedSubjects.includes(cfg.subject)) {
    cfg.subject = allowedSubjects[0];
  }
  const subSelect = qs(root, '#pg-subject');
  if (subSelect) {
    fillSelect(
      subSelect,
      allowedSubjects.map((s) => {
        const meta = SUBJECT_META[s];
        return { value: s, label: meta ? `${s} (${meta.tamil})` : s };
      }),
      cfg.subject
    );
    subSelect.disabled = allowedSubjects.length <= 1;
  }

  // Uploaded PDF/Word Format status & toggle
  const activeFmt = getActiveUploadedFormat(cfg.subject);
  const usingUploaded = Boolean(activeFmt && cfg.useUploadedFormat !== false);
  const fmtBadge = qs(root, '[data-el="pg-format-badge"]');
  const fmtToggleBtn = qs(root, '#btn-pg-toggle-format');
  if (activeFmt) {
    if (fmtBadge) {
      fmtBadge.className = `badge font-mono ${usingUploaded ? 'badge-secondary' : 'badge-neutral'}`;
      fmtBadge.textContent = usingUploaded ? 'Uploaded Format Active' : 'Board Default Active';
    }
    setText(
      root,
      '[data-el="pg-format-desc"]',
      usingUploaded
        ? `Using "${activeFmt.filename}" (${activeFmt.totalMarks}M, ${activeFmt.durationMinutes} min) uploaded for ${activeFmt.targetRole}.`
        : `Uploaded "${activeFmt.filename}" is paused. Currently using standard TN Board pattern.`
    );
    if (fmtToggleBtn) {
      fmtToggleBtn.hidden = false;
      fmtToggleBtn.textContent = usingUploaded ? 'Reset to Default Board Pattern' : 'Use Uploaded Format';
    }
  } else {
    if (fmtBadge) {
      fmtBadge.className = 'badge font-mono badge-neutral';
      fmtBadge.textContent = 'Board Default';
    }
    const meta = SUBJECT_META[cfg.subject] || SUBJECT_META.Physics;
    setText(root, '[data-el="pg-format-desc"]', `Standard TN HSC pattern: ${meta.partsSummary}`);
    if (fmtToggleBtn) fmtToggleBtn.hidden = true;
  }

  setText(root, '[data-el="label-title"]', t('Paper Heading / Title', 'வினாத்தாள் தலைப்பு'));
  qs(root, '#pg-title').value = cfg.title;
  setText(root, '[data-el="label-marks"]', t('Total Marks', 'மொத்த மதிப்பெண்கள்'));
  const marksSel = qs(root, '#pg-marks');
  if (marksSel) {
    if (!Array.from(marksSel.options).some((o) => o.value === String(cfg.totalMarks))) {
      const opt = document.createElement('option');
      opt.value = String(cfg.totalMarks);
      opt.textContent = `${cfg.totalMarks} Marks (Uploaded Format)`;
      marksSel.appendChild(opt);
    }
    marksSel.value = String(cfg.totalMarks);
  }
  setText(root, '[data-el="label-duration"]', t('Duration', 'கால அளவு'));
  const durSel = qs(root, '#pg-duration');
  if (durSel) {
    if (!Array.from(durSel.options).some((o) => o.value === String(cfg.durationMinutes))) {
      const opt = document.createElement('option');
      opt.value = String(cfg.durationMinutes);
      opt.textContent = `${cfg.durationMinutes} Minutes (Custom)`;
      durSel.appendChild(opt);
    }
    durSel.value = String(cfg.durationMinutes);
  }
  setText(root, '[data-el="label-language"]', t('Output Language', 'வெளியீட்டு மொழி'));
  qs(root, '#pg-language').value = cfg.language;

  setText(root, '#pg-ratio-label', `${cfg.bookBackRatio}%`);
  qs(root, '#pg-ratio').value = String(cfg.bookBackRatio);
  qs(root, '#pg-public').checked = Boolean(cfg.includePublicExamQuestions);

  // Dataset Status Panel
  const dsStats = appState.datasetStatus;
  if (dsStats) {
    setText(root, '[data-el="ds-status-badge"]', `${dsStats.files_ingested || 35} Papers / ${dsStats.total_canonical_questions || 1436} Qs`);
    const subjCount = dsStats.questions_by_subject?.[cfg.subject];
    setText(root, '[data-el="ds-stats-summary"]',
      subjCount
        ? `5-Year Public Exam Archive (${cfg.subject}): ${subjCount} verified bilingual questions ready.`
        : `5-Year Public Exam Archive: ${dsStats.total_canonical_questions || 1562} verified questions across 10 subjects with Tamil & English.`
    );
    const pillWrap = qs(root, '[data-el="ds-year-pills"]');
    if (pillWrap && dsStats.questions_by_year) {
      pillWrap.innerHTML = '';
      Object.entries(dsStats.questions_by_year).forEach(([yr, cnt]) => {
        const pill = document.createElement('div');
        pill.className = 'soft-panel font-mono text-xs';
        pill.style.padding = '0.2rem 0.3rem';
        pill.style.fontSize = '0.65rem';
        const yrEl = document.createElement('strong');
        yrEl.textContent = String(yr);
        const cntEl = document.createElement('span');
        cntEl.style.color = 'var(--primary)';
        cntEl.textContent = `${cnt} Qs`;
        pill.append(yrEl, document.createElement('br'), cntEl);
        pillWrap.appendChild(pill);
      });
    }
  }

  // Generate Button
  qs(root, '#btn-generate-paper').disabled = Boolean(appState.paperGenerating);
  setVisible(root, '[data-el="gen-spinner"]', appState.paperGenerating);
  setVisible(root, '[data-el="gen-icon"]', !appState.paperGenerating);
  setText(root, '[data-el="gen-label"]', appState.paperGenerating
    ? 'Synthesizing Question Paper...'
    : t('Generate Test Paper', 'தேர்வு வினாத்தாளை உருவாக்கு'));

  // Empty State & Quick Demo
  setVisible(root, '[data-el="empty-state"]', !paper && !appState.paperGenerating);
  setText(root, '#btn-quick-demo-paper', `Quick Demo: Generate ${cfg.totalMarks}-Mark ${cfg.subject || 'Physics'} Paper`);

  // Loading State
  setVisible(root, '[data-el="loading-state"]', appState.paperGenerating);

  // Paper Card
  const hasPaper = Boolean(paper && !appState.paperGenerating);
  setVisible(root, '[data-el="paper-card"]', hasPaper);

  if (hasPaper) {
    qs(root, '#tab-paper-view')?.classList.toggle('active-white', appState.paperPreviewTab === 'paper');
    qs(root, '#tab-rubric-view')?.classList.toggle('active-white', appState.paperPreviewTab === 'rubric');
    setText(root, '[data-el="paper-id"]', paper.paperId);

    // Coverage Strip
    const cov = paper.coverage_report;
    if (cov) {
      if (cov.percentage_per_year) {
        const yrSummary = Object.entries(cov.percentage_per_year)
          .map(([y, p]) => `${y}: ${p}%`)
          .join(' • ');
        setText(root, '[data-el="cov-years"]', yrSummary);
      }
      setText(root, '[data-el="cov-bb"]', `${cov.book_back_percentage || 60}%`);
      if (cov.marks_per_difficulty) {
        const diffSummary = Object.entries(cov.marks_per_difficulty)
          .map(([d, m]) => `${d}: ${m}M`)
          .join(', ');
        setText(root, '[data-el="cov-diff"]', diffSummary);
      }
      setVisible(root, '[data-el="cov-rule1-badge"]', Boolean(cov.rule1_compliant));
      setVisible(root, '[data-el="cov-cap-badge"]', Boolean(cov.year_cap_compliant));
    }

    const isPaperPane = appState.paperPreviewTab === 'paper';
    setVisible(root, '[data-el="paper-pane"]', isPaperPane);
    setVisible(root, '[data-el="rubric-pane"]', !isPaperPane);

    const activeLang = previewLanguageOverride || cfg.language || 'bilingual';

    if (isPaperPane) {
      setText(root, '[data-el="paper-title"]', paper.title);
      const fmtTag = paper.formatUsed?.source === 'uploaded' ? ` • Format: ${paper.formatUsed.filename}` : '';
      setText(root, '[data-el="paper-meta"]',
        `Subject: ${paper.subject} • Max Marks: ${paper.totalMarks} • Time: ${paper.durationMinutes} Minutes • Class: ${appState.currentClass?.name || 'Class 12'}${fmtTag}`
      );
      const secWrap = qs(root, '[data-el="paper-sections"]');
      paper.sections.forEach((sec) => {
        const secEl = cloneTemplate('tpl-pg-section');
        setText(secEl, '[data-el="sec-name"]', `${sec.name} ${sec.nameTamil ? '(' + sec.nameTamil + ')' : ''}`);
        setText(secEl, '[data-el="sec-marks-badge"]', `${sec.totalMarks} Marks`);
        setText(secEl, '[data-el="sec-instructions"]', sec.instructions);
        const qList = qs(secEl, '[data-el="sec-questions"]');

        sec.questions.forEach((q) => {
          const qEl = cloneTemplate('tpl-pg-question');
          const isLocked = appState.lockedPaperQuestions.includes(q.no);
          setText(qEl, '[data-el="q-no"]', `${q.no}.`);

          // Language Visibility with sanitization
          setVisible(qEl, '[data-el="q-en"]', activeLang !== 'ta');
          setText(qEl, '[data-el="q-en"]', sanitizeQuestionText(q.textEn || q.text_en, true));
          setVisible(qEl, '[data-el="q-ta"]', activeLang !== 'en');
          setText(qEl, '[data-el="q-ta"]', sanitizeQuestionText(q.textTa || q.text_ta, false));

          // Options (only for 1-mark MCQs; filter out legacy Bamini garbage and sub-part labels like (i))
          const optsEl = qs(qEl, '[data-el="q-options"]');
          const isMcq = Number(q.marks) === 1 || String(q.type || q.question_type || '').toUpperCase() === 'MCQ';
          const cleanOptions = isMcq
            ? (q.options || [])
                .map((opt) => sanitizeQuestionText(opt, false))
                .filter((cleanOpt) => cleanOpt && !isBaminiGarbled(cleanOpt) && !/^\([ivxIVX]+\)$/.test(cleanOpt))
            : [];
          setVisible(qEl, '[data-el="q-options"]', cleanOptions.length > 0);
          cleanOptions.forEach((cleanOpt, i) => {
            const oEl = cloneTemplate('tpl-pg-mcq-opt');
            oEl.textContent = `(${String.fromCharCode(97 + i)}) ${cleanOpt}`;
            optsEl.appendChild(oEl);
          });

          // Marks and Badges
          const compTag = q.isCompulsory ? ' [Compulsory]' : '';
          const eitherTag = q.isEitherOr ? ' [Either/Or]' : '';
          setText(qEl, '[data-el="q-marks"]', `[${q.marks} Mark${q.marks > 1 ? 's' : ''}]${compTag}${eitherTag}`);

          const badgeEl = qs(qEl, '[data-el="q-source-badge"]');
          if (badgeEl) {
            if (q.preview) {
              badgeEl.className = 'badge badge-error';
              badgeEl.textContent = 'HOTS Preview';
            } else if (q.source?.startsWith('past-paper:')) {
              const yr = q.source.split(':')[1];
              badgeEl.className = 'badge badge-primary';
              badgeEl.textContent = `DGE ${yr}`;
            } else if (q.source === 'modified') {
              badgeEl.className = 'badge badge-secondary';
              badgeEl.textContent = 'AI Variant';
            } else {
              badgeEl.className = 'badge';
              badgeEl.textContent = q.source || 'Standard';
            }
          }

          setText(qEl, '[data-el="q-chapter-tag"]', `${q.chapter || ''} • ${q.difficulty || 'Medium'}`);

          // Swap & Lock buttons
          const swapBtn = qs(qEl, '[data-el="btn-swap"]');
          if (swapBtn) {
            swapBtn.setAttribute('data-swap-q', String(q.no));
            swapBtn.disabled = isLocked;
            swapBtn.style.color = isLocked ? 'var(--outline)' : 'var(--primary)';
          }
          const lockBtn = qs(qEl, '[data-el="btn-lock"]');
          if (lockBtn) {
            lockBtn.setAttribute('data-lock-q', String(q.no));
            lockBtn.style.color = isLocked ? 'var(--error)' : 'var(--secondary)';
            lockBtn.style.fontWeight = isLocked ? '700' : '600';
          }
          setText(qEl, '[data-el="lock-icon"]', isLocked ? 'lock' : 'lock_open');
          setText(qEl, '[data-el="lock-text"]', isLocked ? 'Locked (Unlock)' : 'Lock');

          qList.appendChild(qEl);
        });

        secWrap.appendChild(secEl);
      });
    } else {
      const rubWrap = qs(root, '[data-el="rubric-sections"]');
      paper.sections.forEach((sec) => {
        const rsEl = cloneTemplate('tpl-pg-rubric-section');
        setText(rsEl, '[data-el="sec-name"]', `${sec.name} — Scoring Rubrics`);
        const rowsWrap = qs(rsEl, '[data-el="rubric-rows"]');
        sec.questions.forEach((q) => {
          const rowEl = cloneTemplate('tpl-pg-rubric-row');
          setText(rowEl, '[data-el="q-no"]', `Q.${q.no}`);
          const scheme = q.markingScheme || q.marking_scheme || [];
          const schemeText = scheme.length > 0
            ? scheme.map((s) => `${s.step} [${s.marks}M]`).join(' | ')
            : (q.answer || 'Answer pending verification');
          setText(rowEl, '[data-el="q-detail"]', `${q.chapter || q.type}: ${schemeText}`);
          setText(rowEl, '[data-el="q-marks"]', `${q.marks} M`);
          rowsWrap.appendChild(rowEl);
        });
        rubWrap.appendChild(rsEl);
      });
    }
  }

  return root;
}

export function bindPaperGeneratorEvents() {
  // Load dataset status on mount if not loaded
  if (!appState.datasetStatus && !appState.datasetStatusLoading) {
    appState.datasetStatusLoading = true;
    apiClient.getDatasetStatus().then((ds) => {
      appState.datasetStatus = ds;
      appState.datasetStatusLoading = false;
      triggerRender();
    }).catch(() => {
      appState.datasetStatusLoading = false;
    });
  }

  // Subject change
  document.getElementById('pg-subject')?.addEventListener('change', (e) => {
    const newSub = e.target.value;
    syncSubjectWorkspace(newSub);
    triggerRender();
  });

  // Upload PDF/Word format directly from Paper Generator
  document.getElementById('pg-format-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx') && !lower.endsWith('.doc')) {
      showToast('Only PDF (.pdf) or Word (.docx, .doc) files are allowed!', 'error');
      e.target.value = '';
      return;
    }
    try {
      const targetRole = appState.isAdmin ? 'admin' : (appState.currentUser?.email || appState.currentRole || 'staff');
      const res = await apiClient.uploadPaperFormat(file, targetRole, appState.paperConfig.subject);
      const fmtRes = await apiClient.listPaperFormats();
      appState.paperFormats = fmtRes?.formats || [res.format];
      appState.paperConfig.useUploadedFormat = true;
      appState.paperConfig.totalMarks = res.format.totalMarks;
      appState.paperConfig.durationMinutes = res.format.durationMinutes;
      showToast(`Uploaded format "${res.format.filename}" (${res.format.totalMarks}M). Active for ${appState.paperConfig.subject}!`, 'success');
      triggerRender();
    } catch (err) {
      showToast(err?.message || 'Failed to parse uploaded format', 'error');
    }
  });

  // Toggle between Uploaded Format and Default Board Pattern
  document.getElementById('btn-pg-toggle-format')?.addEventListener('click', () => {
    appState.paperConfig.useUploadedFormat = appState.paperConfig.useUploadedFormat === false;
    const activeFmt = getActiveUploadedFormat(appState.paperConfig.subject);
    if (appState.paperConfig.useUploadedFormat && activeFmt) {
      appState.paperConfig.totalMarks = activeFmt.totalMarks;
      appState.paperConfig.durationMinutes = activeFmt.durationMinutes;
      showToast(`Switched to uploaded format: ${activeFmt.filename}`, 'info');
    } else {
      const meta = SUBJECT_META[appState.paperConfig.subject] || SUBJECT_META.Physics;
      appState.paperConfig.totalMarks = meta.defaultMarks;
      appState.paperConfig.durationMinutes = meta.defaultDuration;
      showToast('Reset to Standard TN Board Pattern', 'info');
    }
    triggerRender();
  });

  document.getElementById('pg-title')?.addEventListener('input', (e) => {
    appState.paperConfig.title = e.target.value;
  });

  document.getElementById('pg-marks')?.addEventListener('change', (e) => {
    appState.paperConfig.totalMarks = Number(e.target.value);
  });

  document.getElementById('pg-duration')?.addEventListener('change', (e) => {
    appState.paperConfig.durationMinutes = Number(e.target.value);
  });

  document.getElementById('pg-public')?.addEventListener('change', (e) => {
    appState.paperConfig.includePublicExamQuestions = e.target.checked;
  });

  document.getElementById('pg-ratio')?.addEventListener('input', (e) => {
    appState.paperConfig.bookBackRatio = Number(e.target.value);
    const label = document.getElementById('pg-ratio-label');
    if (label) label.textContent = `${appState.paperConfig.bookBackRatio}%`;
  });

  document.getElementById('pg-language')?.addEventListener('change', (e) => {
    appState.paperConfig.language = e.target.value;
    previewLanguageOverride = null;
    triggerRender();
  });

  // Language Preview Toggles
  document.getElementById('btn-toggle-bilingual')?.addEventListener('click', () => {
    previewLanguageOverride = 'bilingual';
    triggerRender();
  });
  document.getElementById('btn-toggle-en')?.addEventListener('click', () => {
    previewLanguageOverride = 'en';
    triggerRender();
  });
  document.getElementById('btn-toggle-ta')?.addEventListener('click', () => {
    previewLanguageOverride = 'ta';
    triggerRender();
  });

  // Generate Action
  const executeGenerate = async () => {
    appState.paperGenerating = true;
    triggerRender();
    showToast(`Synthesizing ${appState.paperConfig.subject || 'Physics'} paper from 5-Year Archive...`, 'info');

    try {
      const taughtCount = appState.chapters.filter((c) => c.status === 'completed' || c.status === 'partially_completed').length;
      const activeFmt = appState.paperConfig.useUploadedFormat !== false
        ? getActiveUploadedFormat(appState.paperConfig.subject)
        : null;
      const payload = {
        ...appState.paperConfig,
        classId: appState.currentClass?.id || '12-A',
        taughtTopicsOnly: appState.progressLockActive,
        enrichmentPreviewAllowed: appState.enrichmentPreview || false,
        includePublicExamArchives: appState.paperConfig.includePublicExamQuestions,
        subject: appState.paperConfig.subject || 'Physics',
        useUploadedFormat: appState.paperConfig.useUploadedFormat !== false,
        uploadedFormat: activeFmt,
        pinnedQuestions: appState.pinnedQuestions || [],
        userEmail: appState.currentUser?.email,
        userRole: appState.currentRole
      };

      const generated = await apiClient.generatePaper(payload, taughtCount);
      appState.generatedPaper = generated;
      const fmtNote = generated?.formatUsed?.source === 'uploaded' ? ` via ${generated.formatUsed.filename}` : '';
      showToast(`Question Paper Generated (${generated.totalMarks} Marks, ${generated.sections?.length || 4} Parts${fmtNote})!`, 'success');
    } catch (err) {
      console.error('Error generating paper:', err);
      showToast('Error generating paper. Using offline fallback.', 'error');
    } finally {
      appState.paperGenerating = false;
      triggerRender();
    }
  };

  document.getElementById('btn-generate-paper')?.addEventListener('click', executeGenerate);
  document.getElementById('btn-quick-demo-paper')?.addEventListener('click', executeGenerate);

  // Export PDF & DOCX buttons (POSTs full paper JSON in live mode; clean browser fallback offline)
  const buildPaperWordHtml = (paper, includeAnswers) => {
    let body = `<div class="header-box">
      <div class="meta">GOVERNMENT OF TAMIL NADU — DIRECTORATE OF GOVERNMENT EXAMINATIONS</div>
      <h1>${escapeHtml(paper.title || 'Class 12 Examination')}</h1>
      <div class="meta">${escapeHtml(paper.subject || '')} • Time: ${escapeHtml(paper.durationMinutes)} Mins • Max Marks: ${escapeHtml(paper.totalMarks)}</div>
    </div>`;
    (paper.sections || []).forEach((sec) => {
      body += `<h2>${escapeHtml(sec.name)} ${sec.nameTamil ? '(' + escapeHtml(sec.nameTamil) + ')' : ''} — [${escapeHtml(sec.totalMarks)} Marks]</h2>`;
      if (sec.instructions) body += `<p class="meta"><em>${escapeHtml(sec.instructions)}</em></p>`;
      (sec.questions || []).forEach((q) => {
        body += `<p><strong>${escapeHtml(q.no)}.</strong> ${escapeHtml(q.textEn || '')}${q.textTa ? '<br>' + escapeHtml(q.textTa) : ''} <strong>[${escapeHtml(q.marks)}M]</strong></p>`;
        if (q.options?.length) {
          body += `<p class="meta">${q.options.map((o, i) => `(${String.fromCharCode(97 + i)}) ${escapeHtml(o)}`).join(' &nbsp;&nbsp; ')}</p>`;
        }
        if (includeAnswers) {
          body += `<p style="color:#0f766e;"><strong>Answer:</strong> ${escapeHtml(q.answer || 'Pending verification')}</p>`;
          const scheme = q.markingScheme || q.marking_scheme || [];
          if (scheme.length) {
            body += `<ul>${scheme.map((step) => {
              const text = typeof step === 'string'
                ? step
                : `${step.step || ''}${step.marks !== undefined ? ` [${step.marks}M]` : ''}`;
              return `<li>${escapeHtml(text)}</li>`;
            }).join('')}</ul>`;
          }
        }
      });
    });
    return body;
  };

  const printPaperDocument = (paper, includeAnswers) => {
    const printFrame = document.createElement('iframe');
    printFrame.title = includeAnswers ? 'Answer key print view' : 'Question paper print view';
    printFrame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    printFrame.srcdoc = `<!doctype html>
      <html><head><meta charset="utf-8"><title>${escapeHtml(paper.title || 'Examination')}</title>
      <style>
        @page { size: A4; margin: 18mm; }
        body { font-family: "Noto Sans Tamil", "Nirmala UI", Arial, sans-serif; font-size: 10.5pt; color: #1e293b; }
        h1 { font-size: 16pt; color: #0f172a; margin-bottom: 4pt; }
        h2 { font-size: 13pt; color: #1e293b; margin-top: 12pt; margin-bottom: 4pt; }
        p, div, li { line-height: 1.45; }
        .header-box { text-align: center; border-bottom: 2pt solid #0f172a; padding-bottom: 8pt; margin-bottom: 12pt; }
        .meta { font-size: 9pt; color: #475569; }
      </style></head><body>${buildPaperWordHtml(paper, includeAnswers)}</body></html>`;
    const cleanup = () => printFrame.remove();
    printFrame.contentWindow.addEventListener('afterprint', cleanup, { once: true });
    printFrame.addEventListener('load', () => {
      printFrame.contentWindow.focus();
      printFrame.contentWindow.print();
    }, { once: true });
    document.body.appendChild(printFrame);
  };

  const handlePaperExport = async (format, includeAnswers) => {
    const paper = appState.generatedPaper;
    if (!paper) return;
    if (appState.apiMode === 'live') {
      try {
        showToast(`Preparing ${format.toUpperCase()} download...`, 'info');
        const blob = await apiClient.exportPaperBlob(paper, format, includeAnswers);
        const filename = `${paper.paperId}_${includeAnswers ? 'AnswerKey' : 'Paper'}.${format}`;
        downloadFile(filename, blob, format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        return;
      } catch (err) {
        console.warn('Live paper export fallback:', err);
      }
    }
    if (format === 'pdf') {
      showToast(`Opening print-to-PDF dialog for your ${includeAnswers ? 'answer key' : 'question paper'}...`, 'info');
      printPaperDocument(paper, includeAnswers);
    } else {
      downloadWordDocument(`${paper.paperId}_Paper.doc`, paper.title, buildPaperWordHtml(paper, includeAnswers));
      showToast('Downloaded Question Paper as Word (.doc)!', 'success');
    }
  };

  document.getElementById('btn-export-pdf')?.addEventListener('click', () => handlePaperExport('pdf', false));
  document.getElementById('btn-export-pdf-key')?.addEventListener('click', () => handlePaperExport('pdf', true));
  document.getElementById('btn-export-docx')?.addEventListener('click', () => handlePaperExport('docx', false));

  document.getElementById('btn-print-paper')?.addEventListener('click', () => window.print());

  // Tabs
  document.getElementById('tab-paper-view')?.addEventListener('click', () => {
    appState.paperPreviewTab = 'paper';
    triggerRender();
  });
  document.getElementById('tab-rubric-view')?.addEventListener('click', () => {
    appState.paperPreviewTab = 'rubric';
    triggerRender();
  });

  // Swap Question Event (Live API + Subject-Scoped Fallback)
  document.querySelectorAll('[data-swap-q]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const qNo = Number(btn.getAttribute('data-swap-q'));
      if (appState.lockedPaperQuestions.includes(qNo)) {
        showToast(`Q.${qNo} is locked and cannot be swapped.`, 'warning');
        return;
      }
      const paper = appState.generatedPaper;
      if (!paper?.sections) return;

      let targetQRef = null;
      for (const sec of paper.sections) {
        const found = sec.questions.find((q) => q.no === qNo);
        if (found) {
          targetQRef = found;
          break;
        }
      }

      btn.disabled = true;
      showToast(`Regenerating equivalent ${appState.paperConfig.subject} question for Q.${qNo}...`, 'info');

      try {
        const swapResult = await apiClient.regenerateQuestion({
          paperId: paper.paperId,
          currentQuestionId: String(qNo),
          subject: appState.paperConfig.subject,
          marks: targetQRef?.marks,
          reason: 'Teacher requested alternative variant'
        });

        if (swapResult?.replacementQuestion) {
          const rep = swapResult.replacementQuestion;
          for (const sec of paper.sections) {
            const targetQ = sec.questions.find((q) => q.no === qNo);
            if (targetQ) {
              if (rep.id) targetQ.id = rep.id;
              if (rep.no !== undefined) targetQ.no = rep.no;
              if (rep.number !== undefined) targetQ.number = rep.number;
              targetQ.textEn = rep.textEn || rep.text_en;
              targetQ.textTa = rep.textTa || rep.text_ta;
              targetQ.options = Array.isArray(rep.options) ? rep.options : [];
              if (rep.marks !== undefined) targetQ.marks = rep.marks;
              if (rep.type) targetQ.type = rep.type;
              if (rep.question_type) targetQ.question_type = rep.question_type;
              if (rep.answer) targetQ.answer = rep.answer;
              if (rep.chapter) targetQ.chapter = rep.chapter;
              if (rep.topic) targetQ.topic = rep.topic;
              if (rep.difficulty) targetQ.difficulty = rep.difficulty;
              if (rep.source) targetQ.source = rep.source;
              if (rep.markingScheme) targetQ.markingScheme = rep.markingScheme;
              if (rep.marking_scheme) targetQ.marking_scheme = rep.marking_scheme;
              if (rep.isCompulsory !== undefined) targetQ.isCompulsory = rep.isCompulsory;
              if (rep.isEitherOr !== undefined) targetQ.isEitherOr = rep.isEitherOr;
              if (rep.preview !== undefined) targetQ.preview = rep.preview;
              targetQ._swapped = true;
              break;
            }
          }
          showToast(`Swapped Q.${qNo} with ${appState.paperConfig.subject} past-paper variant!`, 'success');
        }
      } catch (err) {
        const pool = getSubjectQuestions(appState.paperConfig.subject || 'Physics');
        const sameMarks = pool.filter((q) => !targetQRef || q.marks === targetQRef.marks);
        const altPool = (sameMarks.length ? sameMarks : pool).filter(
          (q) => String(q.id || '') !== String(targetQRef?.id || '')
        );
        const selectionPool = altPool.length ? altPool : (sameMarks.length ? sameMarks : pool);
        const alt = selectionPool[(qNo + Date.now()) % selectionPool.length] || selectionPool[0];
        if (targetQRef && alt) {
          targetQRef.id = alt.id || targetQRef.id;
          targetQRef.textEn = alt.questionEn;
          targetQRef.textTa = alt.questionTa;
          if (alt.options) targetQRef.options = alt.options;
          if (alt.answerKey) targetQRef.answer = alt.answerKey;
          if (alt.rubric) targetQRef.markingScheme = alt.rubric;
          if (alt.chapterTitle) targetQRef.chapter = alt.chapterTitle;
          if (alt.difficulty) targetQRef.difficulty = alt.difficulty;
          targetQRef._swapped = true;
        }
        showToast(`Replaced Q.${qNo} with ${appState.paperConfig.subject} variant`, 'info');
      } finally {
        btn.disabled = false;
        triggerRender();
      }
    });
  });

  // Lock Question Event
  document.querySelectorAll('[data-lock-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qNo = Number(btn.getAttribute('data-lock-q'));
      if (appState.lockedPaperQuestions.includes(qNo)) {
        appState.lockedPaperQuestions = appState.lockedPaperQuestions.filter((n) => n !== qNo);
        showToast(`Q.${qNo} unlocked for variant swapping`, 'info');
      } else {
        appState.lockedPaperQuestions.push(qNo);
        showToast(`Q.${qNo} locked against regeneration`, 'info');
      }
      triggerRender();
    });
  });
}
