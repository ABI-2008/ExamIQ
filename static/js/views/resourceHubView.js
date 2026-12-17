import { apiClient } from '../api/client.js';
import { getSubjectVersionDiff, SUBJECT_META } from '../data/subjectData.js';
import { appState, showToast, t, triggerRender } from '../state.js';
import { cloneTemplate, fillSelect, qs, setText, setVisible } from '../utils/dom.js';

let rhState = {
  epoch: -1,
  lastSubject: '',
  stream: 'all',
  subject: 'all',
  medium: 'all',
  year: '2026',
  drawerOpen: false,
  importModalOpen: false,
  importing: false
};

export function renderResourceHubView() {
  const root = cloneTemplate('tpl-resource-hub');
  const activeSubj = appState.activeSubject || 'Physics';
  const subjMeta = SUBJECT_META[activeSubj] || SUBJECT_META.Physics;
  if (rhState.epoch !== appState.sessionEpoch || rhState.lastSubject !== activeSubj) {
    rhState.epoch = appState.sessionEpoch;
    rhState.lastSubject = activeSubj;
    rhState.stream = 'all';
    rhState.subject = appState.isAdmin ? 'all' : activeSubj;
    rhState.medium = 'all';
    rhState.drawerOpen = false;
    rhState.importModalOpen = false;
  }

  const allowedSubjs = appState.allowedSubjects || [activeSubj];
  const filtered = appState.resources.filter((r) => {
    if (rhState.subject !== 'all' && r.subject && r.subject !== rhState.subject) return false;
    if (!appState.isAdmin && r.subject && !allowedSubjs.includes(r.subject)) return false;
    if (rhState.stream === 'vocational' && !r.type.includes('Vocational')) return false;
    if (rhState.stream === 'academic' && r.type.includes('Vocational')) return false;
    if (rhState.medium === 'ta' && !r.title.includes('Tamil') && !r.title.includes('தமிழ்') && !r.titleTamil?.includes('தமிழ்')) return false;
    if (rhState.medium === 'en' && !r.title.includes('English') && !r.title.includes('March 2024') && !r.title.includes(activeSubj)) return false;
    if (rhState.year && rhState.year !== 'all' && !String(r.edition || r.title || '').includes(rhState.year)) return false;
    return true;
  });

  setText(root, '[data-el="rh-title"]', t(`Verified Resource Hub — ${activeSubj}`, `அங்கீகரிக்கப்பட்ட பாடநூல் களஞ்சியம் — ${subjMeta.tamil}`));
  setText(
    root,
    '[data-el="rh-banner-desc"]',
    `Directorate of Government Examinations (DGE) ${activeSubj} (${subjMeta.tamil}) textbooks, 5-year public exam archives & marking rubrics are indexed for your workspace.`
  );

  qs(root, '#rh-stream-select').value = rhState.stream;
  const subSel = qs(root, '#rh-subject-select');
  fillSelect(
    subSel,
    [
      ...(appState.isAdmin ? [{ value: 'all', label: `Class 12 • ${activeSubj} (Active)` }] : []),
      ...allowedSubjs.map((s) => ({ value: s, label: `Class 12 • ${s}` }))
    ],
    allowedSubjs.includes(rhState.subject) ? rhState.subject : (appState.isAdmin ? 'all' : activeSubj)
  );
  if (subSel && !appState.isAdmin && allowedSubjs.length <= 1) {
    subSel.disabled = true;
  }
  qs(root, '#rh-medium-select').value = rhState.medium;
  qs(root, '#rh-year-select').value = rhState.year;

  const cardsGrid = qs(root, '[data-el="rh-cards-grid"]');
  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'card col-span-2 muted text-xs';
    empty.style.cssText = 'text-align:center;padding:2rem;';
    empty.textContent = `No ${activeSubj} resources match the selected filter. Reset filters to view all ${activeSubj} materials.`;
    cardsGrid.appendChild(empty);
  } else {
    filtered.forEach((res) => {
      const card = cloneTemplate('tpl-rh-card');
      setText(card, '[data-el="res-type"]', res.type);
      setText(card, '[data-el="res-code"]', res.code);
      const cover = qs(card, '[data-el="res-cover"]');
      if (cover) cover.style.background = `linear-gradient(155deg,${res.badgeColor || '#1e3a8a'},#0f766e)`;
      setText(card, '[data-el="res-title"]', t(res.title, res.titleTamil));
      setText(card, '[data-el="res-publisher"]', res.publisher);
      setText(card, '[data-el="res-stats"]', `${res.chaptersCount} Chapters • ${res.totalPages} Pages • ${res.fileSize}`);
      setText(card, '[data-el="res-ocr-status"]', res.ocrStatus);
      setText(card, '[data-el="res-confidence"]', `${res.confidence}% Confidence`);
      qs(card, '[data-el="btn-preview"]')?.setAttribute('data-preview-res', res.code);
      qs(card, '[data-el="btn-download"]')?.setAttribute('data-download-res', res.code);
      cardsGrid.appendChild(card);
    });
  }

  const vDiff = getSubjectVersionDiff(activeSubj);
  setVisible(root, '#version-drawer-backdrop', rhState.drawerOpen);
  setText(root, '[data-el="drawer-editions"]', `${vDiff.baseEdition} vs ${vDiff.currentEdition}`);
  setText(root, '[data-el="drawer-auditor"]', vDiff.auditedBy);
  setText(root, '[data-el="drawer-date"]', `Date: ${vDiff.lastAuditedDate}`);

  const diffsWrap = qs(root, '[data-el="drawer-diffs"]');
  vDiff.changes.forEach((diff) => {
    const dc = cloneTemplate('tpl-rh-diff-card');
    const dt = qs(dc, '[data-el="diff-type"]');
    if (dt) {
      dt.className = `badge ${diff.type === 'removed' ? 'badge-error' : diff.type === 'added' ? 'badge-secondary' : 'badge-tertiary'}`;
      dt.textContent = diff.type.toUpperCase();
    }
    setText(dc, '[data-el="diff-chapter"]', diff.chapter);
    setText(dc, '[data-el="diff-topic"]', diff.topic);
    setText(dc, '[data-el="diff-rationale"]', diff.rationale);
    diffsWrap.appendChild(dc);
  });

  setVisible(root, '#import-res-backdrop', rhState.importModalOpen);
  const submitBtn = qs(root, '[data-el="imp-submit-btn"]');
  if (submitBtn) submitBtn.disabled = Boolean(rhState.importing);
  setVisible(root, '[data-el="imp-spinner"]', rhState.importing);
  setText(root, '[data-el="imp-submit-label"]', rhState.importing ? 'Executing OCR & Formula Tagging...' : 'Start Ingestion');

  return root;
}

export function bindResourceHubEvents() {
  document.getElementById('rh-stream-select')?.addEventListener('change', (e) => {
    rhState.stream = e.target.value;
    triggerRender();
  });
  document.getElementById('rh-subject-select')?.addEventListener('change', (e) => {
    rhState.subject = e.target.value;
    triggerRender();
  });
  document.getElementById('rh-medium-select')?.addEventListener('change', (e) => {
    rhState.medium = e.target.value;
    triggerRender();
  });
  document.getElementById('rh-year-select')?.addEventListener('change', (e) => {
    rhState.year = e.target.value;
    triggerRender();
  });

  document.getElementById('btn-open-version-drawer')?.addEventListener('click', () => {
    rhState.drawerOpen = true;
    triggerRender();
  });
  document.getElementById('btn-banner-review')?.addEventListener('click', () => {
    rhState.drawerOpen = true;
    triggerRender();
  });
  document.getElementById('btn-close-drawer')?.addEventListener('click', () => {
    rhState.drawerOpen = false;
    triggerRender();
  });
  document.getElementById('btn-close-drawer-footer')?.addEventListener('click', () => {
    rhState.drawerOpen = false;
    triggerRender();
  });
  document.getElementById('version-drawer-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'version-drawer-backdrop') {
      rhState.drawerOpen = false;
      triggerRender();
    }
  });

  document.getElementById('btn-open-import-resource')?.addEventListener('click', () => {
    rhState.importModalOpen = true;
    triggerRender();
  });
  document.getElementById('btn-close-import-res')?.addEventListener('click', () => {
    rhState.importModalOpen = false;
    triggerRender();
  });
  document.getElementById('btn-cancel-import-res')?.addEventListener('click', () => {
    rhState.importModalOpen = false;
    triggerRender();
  });
  document.getElementById('import-res-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'import-res-backdrop') {
      rhState.importModalOpen = false;
      triggerRender();
    }
  });

  document.getElementById('form-import-resource')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const epoch = appState.sessionEpoch;
    const title = document.getElementById('imp-res-title')?.value?.trim() || 'Imported Document';
    const type = document.getElementById('imp-res-type')?.value || 'SCERT Model Paper';
    const medium = document.getElementById('imp-res-medium')?.value || 'Bilingual (Tamil & English)';
    rhState.importing = true;
    triggerRender();
    showToast('Uploading document to OCR engine...', 'info');
    try {
      await apiClient.importResource({ title, type, medium });
      setTimeout(() => {
        if (epoch !== appState.sessionEpoch) return;
        appState.resources.unshift({
          id: `res-imp-${Date.now().toString().slice(-4)}`,
          title,
          titleTamil: title,
          type,
          code: `TN-IMP-${Math.floor(1000 + Math.random() * 9000)}`,
          edition: '2026 Imported',
          publisher: 'School Curricular Upload (OCR Verified)',
          chaptersCount: 5,
          totalPages: 24,
          fileSize: '4.8 MB',
          ocrStatus: 'OCR Completed (99.1%)',
          confidence: 99.1,
          allowedForAI: true,
          badgeColor: '#3525cd'
        });
        rhState.importing = false;
        rhState.importModalOpen = false;
        showToast('Document OCR Complete! 34 new questions indexed into Question Bank.', 'success');
        triggerRender();
      }, 700);
    } catch (err) {
      rhState.importing = false;
      showToast(err.message || 'Failed to import resource', 'error');
      triggerRender();
    }
  });

  document.querySelectorAll('[data-preview-res]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(`Opening interactive reader for ${btn.getAttribute('data-preview-res')}`, 'info');
    });
  });

  document.querySelectorAll('[data-download-res]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast('Downloading verified source from TN SCERT repository', 'success');
    });
  });
}
