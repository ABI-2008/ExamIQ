import { STUDENTS_DATA } from '../data/mockData.js';
import { SUBJECT_META, getSubjectDashboardMetrics, getSubjectStudentDna } from '../data/subjectData.js';
import { appState, escapeHtml, showToast, t, triggerRender } from '../state.js';
import { cloneTemplate, downloadFile, downloadWordDocument, fillSelect, qs, setText, setVisible } from '../utils/dom.js';

export function renderReportsAnalyticsView() {
  const root = cloneTemplate('tpl-reports-analytics');
  const activeSubj = appState.activeSubject || 'Physics';
  const subjMeta = SUBJECT_META[activeSubj] || SUBJECT_META.Physics;
  const metrics = getSubjectDashboardMetrics(activeSubj);
  const rawStudent = STUDENTS_DATA.find((s) => s.id === appState.selectedStudentId) || STUDENTS_DATA[0];
  const selectedStudent = getSubjectStudentDna(activeSubj, rawStudent);
  const gradeLabel = selectedStudent.overallPercentage >= 90 ? 'Grade A+' : selectedStudent.overallPercentage >= 75 ? 'Grade A' : 'Grade B';
  const isSummary = appState.reportType === 'class-summary';

  setText(root, '[data-el="page-title"]', t(`Reports & Analytics — ${activeSubj}`, `அறிக்கைகள் & பகுப்பாய்வு — ${subjMeta.tamil}`));
  setText(root, '[data-el="print-label"]', t('Print Current Report', 'தற்போதைய அறிக்கையை அச்சிடு'));
  setText(root, '[data-el="export-label"]', t('Export Parent Slips (Word)', 'பெற்றோர் அறிக்கைகளைப் பதிவிறக்கு'));

  qs(root, '#rep-tab-summary')?.classList.toggle('active-white', isSummary);
  qs(root, '#rep-tab-parent')?.classList.toggle('active-white', !isSummary);

  setVisible(root, '[data-el="student-picker-wrap"]', !isSummary);
  setText(root, '[data-el="student-label"]', t('Student:', 'மாணவர்:'));
  fillSelect(
    qs(root, '#rep-student-select'),
    STUDENTS_DATA.map((s) => ({
      value: s.id,
      label: `${s.name} (Roll #${s.rollNo})`
    })),
    selectedStudent.id
  );

  setVisible(root, '[data-el="summary-pane"]', isSummary);
  setVisible(root, '[data-el="parent-pane"]', !isSummary);

  setText(root, '[data-el="kpi1-label"]', t(`${activeSubj} Cohort Average`, `${subjMeta.tamil} வகுப்பு சராசரி`));
  setText(root, '[data-el="rep-kpi1-val"]', metrics.classAvg);
  setText(root, '[data-el="rep-kpi1-sub"]', `↑ ${metrics.delta} improvement from ${metrics.baseline} baseline`);
  setText(root, '[data-el="kpi2-label"]', t('Board Exam Readiness', 'பொதுத்தேர்வு தயார்நிலை'));
  setText(root, '[data-el="rep-kpi2-val"]', metrics.readiness);
  setText(root, '[data-el="kpi3-label"]', t('Remedial Resolution', 'கூடுதல் கற்றல் முன்னேற்றம்'));
  setText(root, '[data-el="rep-kpi3-val"]', metrics.remedialCleared);
  setText(root, '[data-el="rep-kpi3-sub"]', `${activeSubj} targeted concepts cleared`);

  const taughtCount = (appState.chapters || []).reduce((acc, c) => acc + c.subtopics.filter((s) => s.status === 'completed' || s.status === 'revised').length, 0);
  const totalCount = (appState.chapters || []).reduce((acc, c) => acc + c.subtopics.length, 0);
  setText(root, '[data-el="card-school"]', appState.currentSchool.name.toUpperCase());
  setText(root, '[data-el="card-heading"]', `Class 12 Mid-Term Progress Card — ${activeSubj} (2026)`);
  setText(root, '[data-el="card-student-meta"]', `Student: ${selectedStudent.name} • Roll #${selectedStudent.rollNo} • ${appState.currentClass.name} • ${activeSubj}`);
  setText(root, '[data-el="card-marks"]', `${selectedStudent.overallPercentage}% (${gradeLabel})`);
  setText(root, '[data-el="card-rank"]', `${selectedStudent.rank} of ${appState.currentClass.studentsCount}`);
  setText(root, '[data-el="card-attendance"]', selectedStudent.attendance);
  setText(root, '[data-el="card-topics-tested"]', `${taughtCount} of ${totalCount} Verified Taught Units`);
  setText(
    root,
    '[data-el="card-observations"]',
    `${selectedStudent.name} demonstrates strong consistency in ${selectedStudent.learningDna.strengths.join(', ')}. ${selectedStudent.learningDna.recommendedAction}`
  );
  setText(root, '[data-el="card-teacher-name"]', appState.currentUser?.name || 'Subject Staff');
  setText(root, '[data-el="card-teacher-role"]', appState.isAdmin ? `Principal / ${activeSubj} Coordinator` : `Department of ${activeSubj}`);
  setText(root, '[data-el="card-principal-sub"]', `Headmaster / Principal (${appState.currentSchool.district})`);

  return root;
}

export function bindReportsAnalyticsEvents() {
  document.getElementById('rep-tab-summary')?.addEventListener('click', () => {
    appState.reportType = 'class-summary';
    triggerRender();
  });
  document.getElementById('rep-tab-parent')?.addEventListener('click', () => {
    appState.reportType = 'parent-slips';
    triggerRender();
  });
  document.getElementById('rep-student-select')?.addEventListener('change', (e) => {
    appState.selectedStudentId = e.target.value;
    triggerRender();
  });
  document.getElementById('btn-print-report')?.addEventListener('click', () => window.print());

  document.getElementById('btn-export-reports-csv')?.addEventListener('click', () => {
    const activeSubj = appState.activeSubject || 'Physics';
    const rows = [['RollNo', 'StudentName', 'Subject', 'OverallPercentage', 'Grade', 'Rank', 'Attendance', 'Strengths', 'RecommendedAction']];
    STUDENTS_DATA.forEach((raw) => {
      const s = getSubjectStudentDna(activeSubj, raw);
      const grade = s.overallPercentage >= 90 ? 'A+' : s.overallPercentage >= 75 ? 'A' : 'B';
      const safeName = String(s.name || '').replace(/"/g, '""');
      const strengths = `"${(s.learningDna?.strengths || []).join('; ')}"`;
      const action = `"${String(s.learningDna?.recommendedAction || '').replace(/"/g, '""')}"`;
      rows.push([s.rollNo, `"${safeName}"`, activeSubj, s.overallPercentage, grade, s.rank, s.attendance, strengths, action]);
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const ok = downloadFile(`student-performance-${activeSubj.toLowerCase().replace(/\s+/g, '-')}-${appState.currentClass?.id || '12-A'}.csv`, csv);
    if (ok) {
      showToast('Exported student performance records to CSV format', 'success');
    }
  });

  document.getElementById('btn-export-reports-word')?.addEventListener('click', () => {
    const isSummary = appState.reportType === 'class-summary';
    const activeSubj = appState.activeSubject || 'Physics';
    const metrics = getSubjectDashboardMetrics(activeSubj);
    const school = appState.currentSchool?.name || 'Tamil Nadu State Board Higher Secondary School';
    const cls = appState.currentClass?.name || 'Class 12';
    const teacherName = appState.currentUser?.name || 'Subject Staff';

    if (isSummary) {
      let rowsHtml = '';
      STUDENTS_DATA.forEach((raw) => {
        const s = getSubjectStudentDna(activeSubj, raw);
        const grade = s.overallPercentage >= 90 ? 'A+' : s.overallPercentage >= 75 ? 'A' : 'B';
        rowsHtml += `<tr>
          <td><strong>${escapeHtml(s.rollNo)}</strong></td>
          <td>${escapeHtml(s.name)}</td>
          <td class="text-center">${escapeHtml(s.overallPercentage)}%</td>
          <td class="text-center"><strong>${grade}</strong></td>
          <td class="text-center">${escapeHtml(s.rank)}</td>
          <td class="text-center">${escapeHtml(s.attendance)}</td>
          <td>${escapeHtml((s.learningDna?.strengths || []).join(', '))}</td>
        </tr>`;
      });

      const html = `
        <div class="header-box">
          <div class="meta">GOVERNMENT OF TAMIL NADU — DEPARTMENT OF SCHOOL EDUCATION</div>
          <h1>${escapeHtml(school)}</h1>
          <h2>CLASS CURRICULAR PERFORMANCE AUDIT — ${escapeHtml(activeSubj.toUpperCase())} (2026)</h2>
          <div class="meta">Class: ${escapeHtml(cls)} • Subject: ${escapeHtml(activeSubj)} • Cohort Average: ${escapeHtml(metrics.classAvg)} • Board Readiness: ${escapeHtml(metrics.readiness)}</div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Student Name</th>
              <th class="text-center">Overall %</th>
              <th class="text-center">Grade</th>
              <th class="text-center">Rank</th>
              <th class="text-center">Attendance</th>
              <th>${escapeHtml(activeSubj)} Strengths</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        <div style="margin-top:24pt;display:flex;justify-content:space-between;">
          <div><strong>${escapeHtml(activeSubj)} Teacher</strong><br><span class="meta">${escapeHtml(teacherName)}</span></div>
          <div style="text-align:right;"><strong>Headmaster / Principal</strong><br><span class="meta">Dr. K. Arulmozhi</span></div>
        </div>
      `;
      downloadWordDocument(`class-performance-audit-${activeSubj.toLowerCase().replace(/\s+/g, '-')}-${appState.currentClass?.id || '12-A'}.doc`, 'Class Performance Audit', html);
      showToast('Exported class curricular audit as Word (.doc)', 'success');
    } else {
      const raw = STUDENTS_DATA.find((s) => s.id === appState.selectedStudentId) || STUDENTS_DATA[0];
      const selectedStudent = getSubjectStudentDna(activeSubj, raw);
      const gradeLabel = selectedStudent.overallPercentage >= 90 ? 'Grade A+' : selectedStudent.overallPercentage >= 75 ? 'Grade A' : 'Grade B';

      const html = `
        <div class="header-box">
          <div class="meta">GOVERNMENT OF TAMIL NADU — DEPARTMENT OF SCHOOL EDUCATION</div>
          <h1>${escapeHtml(school)}</h1>
          <h2>CLASS 12 PROGRESS CARD — ${escapeHtml(activeSubj.toUpperCase())} (2026)</h2>
          <div class="meta">Student: ${escapeHtml(selectedStudent.name)} • Roll #${escapeHtml(selectedStudent.rollNo)} • ${escapeHtml(cls)} • Academic Year 2026</div>
        </div>
        <table>
          <tr><th style="width:30%;">Overall Marks</th><td><strong>${escapeHtml(selectedStudent.overallPercentage)}% (${gradeLabel})</strong></td></tr>
          <tr><th>Cohort Rank</th><td>${escapeHtml(selectedStudent.rank)} of ${escapeHtml(appState.currentClass?.studentsCount || 46)}</td></tr>
          <tr><th>Class Attendance</th><td>${escapeHtml(selectedStudent.attendance)}</td></tr>
          <tr><th>Key Strengths (${escapeHtml(activeSubj)})</th><td>${escapeHtml((selectedStudent.learningDna?.strengths || []).join(', '))}</td></tr>
          <tr><th>Teacher Observations &amp; Action Plan</th><td>${escapeHtml(selectedStudent.name)} demonstrates strong consistency in ${escapeHtml((selectedStudent.learningDna?.strengths || []).join(', '))}. ${escapeHtml(selectedStudent.learningDna?.recommendedAction || '')}</td></tr>
        </table>
        <div style="margin-top:30pt;display:flex;justify-content:space-between;">
          <div><strong>${escapeHtml(activeSubj)} Staff</strong><br><span class="meta">${escapeHtml(teacherName)}</span></div>
          <div style="text-align:right;"><strong>Principal / Headmaster</strong><br><span class="meta">Dr. K. Arulmozhi</span></div>
        </div>
      `;
      downloadWordDocument(`progress-card-${selectedStudent.rollNo}-${activeSubj.toLowerCase().replace(/\s+/g, '-')}.doc`, `Progress Card - ${selectedStudent.name}`, html);
      showToast(`Exported ${activeSubj} progress card for ${selectedStudent.name} as Word (.doc)`, 'success');
    }
  });

  document.getElementById('btn-export-parent-slips')?.addEventListener('click', () => {
    const activeSubj = appState.activeSubject || 'Physics';
    const raw = STUDENTS_DATA.find((s) => s.id === appState.selectedStudentId) || STUDENTS_DATA[0];
    const selectedStudent = getSubjectStudentDna(activeSubj, raw);
    const school = appState.currentSchool?.name || 'Tamil Nadu State Board Higher Secondary School';
    const gradeLabel = selectedStudent.overallPercentage >= 90 ? 'Grade A+' : selectedStudent.overallPercentage >= 75 ? 'Grade A' : 'Grade B';

    const html = `
      <div class="header-box">
        <div class="meta">GOVERNMENT OF TAMIL NADU — DEPARTMENT OF SCHOOL EDUCATION</div>
        <h1>${escapeHtml(school)}</h1>
        <h2>OFFICIAL PARENT PROGRESS SLIP — ${escapeHtml(activeSubj.toUpperCase())} (2026)</h2>
        <div class="meta">Student: ${escapeHtml(selectedStudent.name)} • Roll #${escapeHtml(selectedStudent.rollNo)} • Academic Year 2026</div>
      </div>
      <table>
        <tr><th>Subject</th><td>${escapeHtml(activeSubj)}</td></tr>
        <tr><th>Overall Score</th><td><strong>${escapeHtml(selectedStudent.overallPercentage)}% (${gradeLabel})</strong></td></tr>
        <tr><th>Rank in Class</th><td>${escapeHtml(selectedStudent.rank)}</td></tr>
        <tr><th>Attendance</th><td>${escapeHtml(selectedStudent.attendance)}</td></tr>
        <tr><th>Teacher Recommendation</th><td>${escapeHtml(selectedStudent.learningDna?.recommendedAction || 'Continue regular practice.')}</td></tr>
      </table>
    `;
    downloadWordDocument(`parent-slip-${selectedStudent.rollNo}-${activeSubj.toLowerCase().replace(/\s+/g, '-')}.doc`, `Parent Progress Slip`, html);
    showToast(`Exported ${activeSubj} parent progress slip as Word (.doc)`, 'success');
  });
}
