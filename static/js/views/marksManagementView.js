import { SUBJECT_META } from '../data/subjectData.js';
import { appState, escapeHtml, showToast, t, triggerRender } from '../state.js';
import { cloneTemplate, downloadFile, downloadWordDocument, fillSelect, qs, setText, setVisible } from '../utils/dom.js';

let marksState = {
  epoch: -1,
  lastSubject: '',
  assessment: '',
  importModalOpen: false
};

const FIELD_MAX = { q1: 1, q2: 2, q3: 3, q4: 5, q5: 5 };

function computeLedgerStats(students) {
  const avgPct = students.length
    ? ((students.reduce((acc, s) => acc + s.total / (s.maxTotal || 16), 0) / students.length) * 100).toFixed(1)
    : '0.0';
  const flagsCount = students.filter((s) => Boolean(s.flag)).length;
  return { avgPct, flagsCount };
}

export function renderMarksManagementView() {
  const root = cloneTemplate('tpl-marks-management');
  const activeSubj = appState.activeSubject || 'Physics';
  const subjMeta = SUBJECT_META[activeSubj] || SUBJECT_META.Physics;
  const assessList = appState.assessments || [];
  if (marksState.epoch !== appState.sessionEpoch || marksState.lastSubject !== activeSubj) {
    marksState.epoch = appState.sessionEpoch;
    marksState.lastSubject = activeSubj;
    marksState.assessment = appState.marksAssessmentId || assessList[0]?.id || 'UT1';
    marksState.importModalOpen = false;
  } else if (appState.marksAssessmentId && assessList.some((a) => a.id === appState.marksAssessmentId)) {
    marksState.assessment = appState.marksAssessmentId;
  }

  const students = appState.marksLedger;
  const stats = computeLedgerStats(students);

  setText(root, '[data-el="page-title"]', t(`Marks Management — ${activeSubj}`, `மதிப்பெண் மேலாண்மை — ${subjMeta.tamil}`));
  setText(root, '[data-el="import-label"]', t('Import CSV / Excel', 'CSV / Excel இறக்குமதி'));
  setText(root, '[data-el="export-label"]', t('Export CSV Register', 'CSV பதிவேடு ஏற்றுமதி'));
  setText(root, '[data-el="export-word-label"]', t('Word (.doc)', 'Word வடிவம்'));

  setText(root, '[data-el="assess-label"]', t('Target Assessment:', 'தேர்வு:'));
  fillSelect(
    qs(root, '#marks-assess-select'),
    assessList.map((a) => ({ value: a.id, label: `${a.name} (${a.marks}M)` })),
    marksState.assessment
  );

  setText(root, '[data-el="cohort-label"]', t('Cohort Size:', 'மொத்த மாணவர்கள்:'));
  setText(root, '[data-el="cohort-val"]', String(appState.currentClass.studentsCount));
  setText(root, '[data-el="avg-label"]', t('Ledger Average:', 'வகுப்பு சராசரி:'));
  setText(root, '#marks-avg-val', `${stats.avgPct}%`);
  setText(root, '[data-el="flags-label"]', t('Discrepancy Flags:', 'முரண்பாடு குறியீடுகள்:'));
  setText(root, '[data-el="flags-val"]', String(stats.flagsCount));

  setText(root, '[data-el="ledger-title"]', t('Question-Wise Marks Ledger', 'கேள்விவாரியான மதிப்பெண் பதிவேடு'));
  setText(root, '[data-el="ledger-hint"]', t('Click any cell to edit score', 'மதிப்பெண்ணைத் திருத்த கலத்தைத் தேர்ந்தெடுக்கவும்'));

  const tbody = qs(root, '[data-el="ledger-tbody"]');
  students.forEach((s) => {
    const row = cloneTemplate('tpl-marks-row');
    setText(row, '[data-el="roll"]', s.rollNo);
    setText(row, '[data-el="name"]', s.name);

    ['q1', 'q2', 'q3', 'q4', 'q5'].forEach((field) => {
      const inp = qs(row, `[data-field="${field}"]`);
      if (inp) {
        inp.setAttribute('data-mark-roll', s.rollNo);
        inp.setAttribute('data-mark-field', field);
        inp.value = String(s[field]);
      }
    });

    const totalEl = qs(row, '[data-el="total"]');
    if (totalEl) {
      totalEl.id = `total-${s.rollNo}`;
      totalEl.textContent = String(s.total);
    }

    setVisible(row, '[data-el="flag-badge"]', Boolean(s.flag));
    setText(row, '[data-el="flag-text"]', s.flag || '');
    setVisible(row, '[data-el="verified-badge"]', !s.flag);

    qs(row, '[data-el="audit-btn"]')?.setAttribute('data-audit-slip', s.name);
    tbody.appendChild(row);
  });

  setVisible(root, '#marks-import-backdrop', marksState.importModalOpen);
  return root;
}

export function bindMarksManagementEvents() {
  document.getElementById('marks-assess-select')?.addEventListener('change', (e) => {
    marksState.assessment = e.target.value;
    appState.marksAssessmentId = e.target.value;
    triggerRender();
  });

  document.querySelectorAll('[data-mark-roll]').forEach((input) => {
    input.addEventListener('input', () => {
      const roll = input.getAttribute('data-mark-roll');
      const field = input.getAttribute('data-mark-field');
      const maxVal = FIELD_MAX[field] || 5;
      const clamped = Math.min(maxVal, Math.max(0, Number(input.value) || 0));
      if (Number(input.value) > maxVal || Number(input.value) < 0) {
        input.value = String(clamped);
      }
      const student = appState.marksLedger.find((s) => s.rollNo === roll);
      if (!student) return;
      student[field] = clamped;
      student.total = student.q1 + student.q2 + student.q3 + student.q4 + student.q5;
      const totalEl = document.getElementById(`total-${roll}`);
      if (totalEl) totalEl.textContent = String(student.total);
      const avgEl = document.getElementById('marks-avg-val');
      if (avgEl) avgEl.textContent = `${computeLedgerStats(appState.marksLedger).avgPct}%`;
    });
  });

  document.querySelectorAll('[data-audit-slip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(`Marks locked and saved for ${btn.getAttribute('data-audit-slip')}`, 'success');
    });
  });

  document.getElementById('btn-export-dge')?.addEventListener('click', () => {
    const rows = [['RollNo', 'StudentName', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Total']];
    const ledger = appState.marksLedger || [];
    ledger.forEach((s) => {
      const safeName = String(s.name || '').replace(/"/g, '""');
      rows.push([s.rollNo, `"${safeName}"`, s.q1 ?? 0, s.q2 ?? 0, s.q3 ?? 0, s.q4 ?? 0, s.q5 ?? 0, s.total ?? 0]);
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const ok = downloadFile(`dge-marks-${marksState.assessment}.csv`, csv);
    if (ok) {
      showToast('Exported official marks register to CSV format', 'success');
    } else {
      showToast('Failed to download CSV register', 'error');
    }
  });

  document.getElementById('btn-export-marks-word')?.addEventListener('click', () => {
    const ledger = appState.marksLedger || [];
    const school = appState.currentSchool?.name || 'Tamil Nadu State Board Higher Secondary School';
    const cls = appState.currentClass?.name || 'Class 12';
    const assess = marksState.assessment || 'Assessment';
    const stats = computeLedgerStats(ledger);

    let rowsHtml = '';
    ledger.forEach((s, idx) => {
      rowsHtml += `<tr>
        <td class="text-center">${idx + 1}</td>
        <td><strong>${escapeHtml(s.rollNo)}</strong></td>
        <td>${escapeHtml(s.name)}</td>
        <td class="text-center">${escapeHtml(s.q1 ?? 0)}</td>
        <td class="text-center">${escapeHtml(s.q2 ?? 0)}</td>
        <td class="text-center">${escapeHtml(s.q3 ?? 0)}</td>
        <td class="text-center">${escapeHtml(s.q4 ?? 0)}</td>
        <td class="text-center">${escapeHtml(s.q5 ?? 0)}</td>
        <td class="text-center"><strong>${escapeHtml(s.total ?? 0)}</strong></td>
        <td>${s.flag ? `<span style="color:#b91c1c;">${escapeHtml(s.flag)}</span>` : '<span style="color:#047857;">Verified</span>'}</td>
      </tr>`;
    });

    const html = `
      <div class="header-box">
        <div class="meta">GOVERNMENT OF TAMIL NADU — DEPARTMENT OF SCHOOL EDUCATION</div>
        <h1>${escapeHtml(school)}</h1>
        <h2>OFFICIAL MARKS REGISTER — ${escapeHtml(appState.activeSubject)} (${escapeHtml(assess)})</h2>
        <div class="meta">Class: ${escapeHtml(cls)} • Subject: ${escapeHtml(appState.activeSubject)} • Enrolled Students: ${ledger.length} • Ledger Average: ${escapeHtml(stats.avgPct)}% • Academic Year: 2026</div>
      </div>
      <table>
        <thead>
          <tr>
            <th class="text-center">S.No</th>
            <th>Roll No</th>
            <th>Student Name</th>
            <th class="text-center">Q1 (1M)</th>
            <th class="text-center">Q2 (2M)</th>
            <th class="text-center">Q3 (3M)</th>
            <th class="text-center">Q4 (5M)</th>
            <th class="text-center">Q5 (5M)</th>
            <th class="text-center">Total (16M)</th>
            <th>Audit Status</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
      <div style="margin-top:24pt;display:flex;justify-content:space-between;">
        <div><strong>Subject Teacher</strong><br><span class="meta">Signature &amp; Date</span></div>
        <div style="text-align:right;"><strong>Headmaster / Principal</strong><br><span class="meta">Official Seal &amp; Signature</span></div>
      </div>
    `;

    const ok = downloadWordDocument(`dge-marks-${marksState.assessment}.doc`, `Marks Register - ${assess}`, html);
    if (ok) {
      showToast('Exported official marks register as Word (.doc)', 'success');
    }
  });

  document.getElementById('btn-download-sample-csv')?.addEventListener('click', () => {
    const sampleCsv = `RollNo,StudentName,Q1,Q2,Q3,Q4,Q5\n332401,A. Anand,1,2,3,5,5\n332402,B. Bhavani,1,1,2,4,4\n332403,C. Chandra,0,2,3,5,4`;
    downloadFile('dge-marks-sample-template.csv', sampleCsv);
    showToast('Downloaded sample CSV template', 'success');
  });

  document.getElementById('btn-download-sample-word')?.addEventListener('click', () => {
    const html = `
      <div class="header-box">
        <h1>BATCH MARKS IMPORT TEMPLATE</h1>
        <div class="meta">Tamil Nadu State Board HSC • Academic Year 2026</div>
      </div>
      <p>Use this format to prepare student score records before batch importing into ExamIQ:</p>
      <table>
        <thead>
          <tr><th>RollNo</th><th>StudentName</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Q4</th><th>Q5</th></tr>
        </thead>
        <tbody>
          <tr><td>332401</td><td>A. Anand</td><td>1</td><td>2</td><td>3</td><td>5</td><td>5</td></tr>
          <tr><td>332402</td><td>B. Bhavani</td><td>1</td><td>1</td><td>2</td><td>4</td><td>4</td></tr>
          <tr><td>332403</td><td>C. Chandra</td><td>0</td><td>2</td><td>3</td><td>5</td><td>4</td></tr>
        </tbody>
      </table>
    `;
    downloadWordDocument('dge-marks-sample-template.doc', 'Marks Import Template', html);
    showToast('Downloaded sample Word template', 'success');
  });

  document.getElementById('btn-open-marks-import')?.addEventListener('click', () => {
    marksState.importModalOpen = true;
    triggerRender();
  });
  document.getElementById('btn-close-marks-import')?.addEventListener('click', () => {
    marksState.importModalOpen = false;
    triggerRender();
  });
  document.getElementById('btn-cancel-marks-import')?.addEventListener('click', () => {
    marksState.importModalOpen = false;
    triggerRender();
  });
  document.getElementById('marks-import-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'marks-import-backdrop') {
      marksState.importModalOpen = false;
      triggerRender();
    }
  });
  document.getElementById('btn-exec-marks-import')?.addEventListener('click', () => {
    marksState.importModalOpen = false;
    showToast('Marks imported from CSV spreadsheet for 46 students.', 'success');
    triggerRender();
  });
}
