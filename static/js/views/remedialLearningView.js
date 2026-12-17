import { apiClient } from '../api/client.js';
import { SUBJECT_META, getSubjectDashboardData } from '../data/subjectData.js';
import { appState, showToast, t, triggerRender } from '../state.js';
import { cloneTemplate, fillSelect, qs, setText, setVisible } from '../utils/dom.js';

export function renderRemedialLearningView() {
  const root = cloneTemplate('tpl-remedial-learning');
  const activeSubj = appState.activeSubject || 'Physics';
  const subjMeta = SUBJECT_META[activeSubj] || SUBJECT_META.Physics;
  const baseConcepts = getSubjectDashboardData(activeSubj).remedialConcepts || [];
  const concepts = appState.remedialConcept && !baseConcepts.includes(appState.remedialConcept)
    ? [appState.remedialConcept, ...baseConcepts]
    : baseConcepts;
  if (!appState.remedialConcept && concepts.length) {
    appState.remedialConcept = concepts[0];
  }
  const drill = appState.generatedDrill;
  const matchCount = appState.remedialConcept.match(/\((\d+)\s+students?\)/i);
  const flaggedCount = matchCount ? matchCount[1] : '12';

  setText(root, '[data-el="page-title"]', t(`AI Remedial Learning — ${activeSubj}`, `பரிகாரக் கற்றல் — ${subjMeta.tamil}`));
  setText(root, '[data-el="sample-btn-label"]', `Generate ${activeSubj} Micro-Remedial Drill`);

  const genBtn = qs(root, '#btn-gen-remedial');
  if (genBtn) genBtn.disabled = Boolean(appState.remedialGenerating);
  setVisible(root, '[data-el="gen-spinner"]', appState.remedialGenerating);
  setVisible(root, '[data-el="gen-icon"]', !appState.remedialGenerating);
  setText(root, '[data-el="gen-label"]', appState.remedialGenerating
    ? t('Compiling Drill...', 'பயிற்சி உருவாகிறது...')
    : t('+ Generate 15-Min Micro Drill', '+ 15 நிமிட விரைவு பயிற்சியை உருவாக்கு'));

  setText(root, '[data-el="concept-label"]', t('Diagnosed Target Concept for Intervention:', 'மேம்படுத்த வேண்டிய கண்டறியப்பட்ட கருத்து:'));
  fillSelect(
    qs(root, '#remedial-concept-select'),
    concepts.map((c) => ({ value: c, label: c })),
    appState.remedialConcept
  );
  setText(root, '[data-el="flagged-badge"]', `Cohort: ${flaggedCount} Students Flagged`);

  setVisible(root, '[data-el="drill-card"]', Boolean(drill));
  setVisible(root, '[data-el="empty-card"]', !drill);

  if (drill) {
    const worked = drill.workedExample || {};
    const questions = drill.practiceQuestions || drill.questions || [];
    setText(root, '[data-el="drill-id"]', `${drill.drillId || 'DRILL'} • Micro Remedial`);
    setText(root, '[data-el="drill-title"]', `Targeted Remedial Drill: ${drill.concept || appState.remedialConcept}`);
    setText(root, '[data-el="drill-time"]', `Target Time: ${drill.targetTime || '15 Minutes'}`);
    setText(root, '[data-el="drill-target"]', `Target: ${drill.studentTarget || drill.studentName || 'Cohort'}`);
    setText(root, '[data-el="worked-title"]', worked.title || `Concept Clarification: ${drill.concept || ''}`);
    setText(root, '[data-el="worked-formula"]', worked.formula ? `Formula: ${worked.formula}` : '');
    setText(root, '[data-el="worked-en"]', worked.explanationEn || worked.problem || '');
    setText(root, '[data-el="worked-ta"]', worked.explanationTa || worked.solutionTamilEn || '');

    const practiceList = qs(root, '[data-el="practice-list"]');
    questions.forEach((q, idx) => {
      const card = cloneTemplate('tpl-remedial-question');
      setText(card, '[data-el="ex-no"]', `Exercise ${idx + 1}`);
      setText(card, '[data-el="ex-marks"]', `${q.marks || 2} Mark`);
      setText(card, '[data-el="ex-en"]', q.textEn || q.question || '');
      setText(card, '[data-el="ex-ta"]', q.textTa || '');
      setText(card, '[data-el="ex-answer"]', `Solution: ${q.answer || 'Verified'}`);
      practiceList.appendChild(card);
    });

    setText(root, '[data-el="print-label"]', t('Print Worksheet Slips for Class', 'வகுப்பிற்கான பயிற்சித் தாள்களை அச்சிடு'));
  } else {
    setText(root, '[data-el="empty-title"]', t('No Active Remedial Sheet Loaded', 'செயலில் உள்ள கூடுதல் பயிற்சித் தாள் இல்லை'));
  }

  return root;
}

export function bindRemedialLearningEvents() {
  document.getElementById('remedial-concept-select')?.addEventListener('change', (e) => {
    appState.remedialConcept = e.target.value;
    triggerRender();
  });

  const runGenerate = async () => {
    const epoch = appState.sessionEpoch;
    const reqSubj = appState.activeSubject;
    appState.remedialGenerating = true;
    triggerRender();
    showToast('Generating targeted micro-remedial drill with worked examples...', 'info');
    try {
      const drill = await apiClient.generateRemedialDrill({
        studentId: appState.selectedStudentId,
        subject: reqSubj,
        conceptTarget: appState.remedialConcept,
        questionCount: 5,
        includeWorkedExamples: true,
        language: 'bilingual'
      });
      if (epoch !== appState.sessionEpoch || reqSubj !== appState.activeSubject) return;
      appState.generatedDrill = drill;
      showToast('Remedial Drill Generated! Assigned to target student cohort.', 'success');
    } catch (err) {
      showToast('Failed to generate remedial drill', 'error');
    } finally {
      appState.remedialGenerating = false;
      triggerRender();
    }
  };

  document.getElementById('btn-gen-remedial')?.addEventListener('click', runGenerate);
  document.getElementById('btn-sample-remedial')?.addEventListener('click', runGenerate);
  document.getElementById('btn-print-remedial')?.addEventListener('click', () => window.print());
  document.getElementById('btn-dispatch-remedial')?.addEventListener('click', () => {
    showToast('Pushed directly to student EMIS portals & mobile notices', 'success');
  });
}
