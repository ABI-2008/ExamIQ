import { apiClient } from '../api/client.js';
import { SCHOOL_DATA } from '../data/mockData.js';
import { SUBJECTS_CATALOG } from '../data/subjectData.js';
import { appState, showToast, t, triggerRender } from '../state.js';
import { cloneTemplate, fillSelect, qs, setText, setVisible } from '../utils/dom.js';

const AUDIT_LOGS = [
  { id: 'LOG-9821', user: 'K. Meenakshi Sundaram (PGT)', action: 'Enforced Teaching Progress Lock on Class 12-A', time: '10 Nov 2024, 18:30:12', ip: '10.24.1.84', status: 'Success' },
  { id: 'LOG-9820', user: 'K. Meenakshi Sundaram (PGT)', action: 'Approved Evaluation EVAL-2024-UT2-014 (+0.5 marks adjusted)', time: '10 Nov 2024, 17:15:45', ip: '10.24.1.84', status: 'Success' },
  { id: 'LOG-9819', user: 'System AI Engine', action: 'DGE March 2024 Answer Keys OCR ingestion completed', time: '10 Nov 2024, 14:02:11', ip: 'ELCOT-DC-TN01', status: 'Success' },
  { id: 'LOG-9818', user: 'Principal Office', action: 'Multi-School Isolation Policy Verified for AY 2026', time: '09 Nov 2024, 11:20:00', ip: '10.24.1.10', status: 'Success' }
];

let adminLocalState = {
  epoch: -1,
  loadedOnce: false,
  editingUser: null,
  selectedRoleForFormat: 'admin',
  selectedSubjectForFormat: 'ALL'
};

function renderSubjectCheckboxes(container, selectedSubjects, prefix) {
  if (!container) return;
  container.replaceChildren();
  SUBJECTS_CATALOG.forEach((subj) => {
    const label = document.createElement('label');
    label.className = 'soft-panel flex-row';
    label.style.cssText = 'padding:0.32rem 0.65rem;font-size:0.74rem;cursor:pointer;gap:0.35rem;border-radius:0.5rem;';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.name = `${prefix}-subj`;
    cb.value = subj;
    cb.checked = selectedSubjects.includes(subj);
    const txt = document.createElement('span');
    txt.textContent = subj;
    label.appendChild(cb);
    label.appendChild(txt);
    container.appendChild(label);
  });
}

function getCheckedSubjects(containerSelector) {
  return Array.from(document.querySelectorAll(`${containerSelector} input[type="checkbox"]:checked`)).map((el) => el.value);
}

export function renderAdminSecurityView() {
  const root = cloneTemplate('tpl-admin-security');

  setText(root, '[data-el="page-title"]', t('Platform Administration & Access Control', 'தள நிர்வாகம் & அணுகல் கட்டுப்பாடு'));
  setText(root, '[data-el="dc-status"]', t('State Data Center (ELCOT) Connected', 'மாநில தரவு மையம் (ELCOT) இணைக்கப்பட்டது'));

  // 1. User Management Table & Form
  const users = appState.managedUsers || [];
  setText(root, '[data-el="users-count-badge"]', `${users.length} Active Logins`);
  renderSubjectCheckboxes(qs(root, '#adm-user-subjects'), ['Physics'], 'add');

  const usersTbody = qs(root, '#adm-users-tbody');
  if (users.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.className = 'text-xs muted';
    td.textContent = 'Loading user accounts...';
    tr.appendChild(td);
    usersTbody.appendChild(tr);
  } else {
    users.forEach((u) => {
      const tr = document.createElement('tr');

      const tdName = document.createElement('td');
      const strong = document.createElement('strong');
      strong.textContent = u.name;
      const roleBadge = document.createElement('span');
      roleBadge.className = `badge ${u.role === 'admin' ? 'badge-primary' : 'badge-secondary'}`;
      roleBadge.style.marginLeft = '0.45rem';
      roleBadge.textContent = u.role.toUpperCase();
      tdName.appendChild(strong);
      tdName.appendChild(roleBadge);

      const tdEmail = document.createElement('td');
      tdEmail.className = 'font-mono text-xs';
      tdEmail.textContent = u.email;

      const tdSubj = document.createElement('td');
      const subjWrap = document.createElement('div');
      subjWrap.className = 'flex-row';
      subjWrap.style.gap = '0.3rem';
      if (u.role === 'admin') {
        const b = document.createElement('span');
        b.className = 'badge badge-primary';
        b.textContent = `All ${SUBJECTS_CATALOG.length} Subjects`;
        subjWrap.appendChild(b);
      } else {
        (u.allowedSubjects || []).forEach((s) => {
          const b = document.createElement('span');
          b.className = 'badge badge-neutral';
          b.textContent = s;
          subjWrap.appendChild(b);
        });
      }
      tdSubj.appendChild(subjWrap);

      const tdAct = document.createElement('td');
      tdAct.style.textAlign = 'right';
      const actWrap = document.createElement('div');
      actWrap.className = 'flex-row';
      actWrap.style.cssText = 'justify-content:flex-end;gap:0.35rem;';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-surface';
      editBtn.style.cssText = 'padding:0.25rem 0.55rem;font-size:0.72rem;';
      editBtn.setAttribute('data-edit-user', u.email);
      editBtn.textContent = 'Edit Access';
      actWrap.appendChild(editBtn);

      if (!u.isSystemProtected && u.email !== 'admin@gmail.com') {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-ghost';
        delBtn.style.cssText = 'padding:0.25rem 0.55rem;font-size:0.72rem;color:var(--error);border-color:var(--error-container);';
        delBtn.setAttribute('data-delete-user', u.email);
        delBtn.textContent = 'Delete Access';
        actWrap.appendChild(delBtn);
      } else {
        const lockSpan = document.createElement('span');
        lockSpan.className = 'text-xs muted';
        lockSpan.textContent = 'Primary Admin';
        actWrap.appendChild(lockSpan);
      }
      tdAct.appendChild(actWrap);

      tr.appendChild(tdName);
      tr.appendChild(tdEmail);
      tr.appendChild(tdSubj);
      tr.appendChild(tdAct);
      usersTbody.appendChild(tr);
    });
  }

  // 2. Paper Format Upload Controls & Table
  const formats = appState.paperFormats || [];
  setText(root, '[data-el="formats-count-badge"]', `${formats.length} Uploaded Format${formats.length === 1 ? '' : 's'}`);

  const roleOptions = [
    { value: 'admin', label: 'Admin Role (Principal / Admin Papers)' },
    { value: 'staff', label: 'Staff Role (All Teachers of Selected Subject)' },
    ...users.filter((u) => u.role !== 'admin').map((u) => ({
      value: u.email,
      label: `Specific Staff: ${u.name} (${u.email})`
    }))
  ];
  fillSelect(qs(root, '#adm-fmt-role'), roleOptions, adminLocalState.selectedRoleForFormat);

  const subjOptions = [
    { value: 'ALL', label: 'All Subjects (Role Default)' },
    ...SUBJECTS_CATALOG.map((s) => ({ value: s, label: s }))
  ];
  fillSelect(qs(root, '#adm-fmt-subject'), subjOptions, adminLocalState.selectedSubjectForFormat);

  const fmtTbody = qs(root, '#adm-formats-tbody');
  if (formats.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.className = 'text-xs muted';
    td.textContent = 'No custom PDF/Word formats uploaded yet. Standard TN State Board patterns are active.';
    tr.appendChild(td);
    fmtTbody.appendChild(tr);
  } else {
    formats.forEach((f) => {
      const tr = document.createElement('tr');

      const tdFile = document.createElement('td');
      const fStrong = document.createElement('strong');
      fStrong.textContent = f.filename;
      const typeBadge = document.createElement('span');
      typeBadge.className = 'badge badge-secondary';
      typeBadge.style.marginLeft = '0.4rem';
      typeBadge.textContent = (f.fileType || 'PDF').toUpperCase();
      tdFile.appendChild(fStrong);
      tdFile.appendChild(typeBadge);

      const tdRole = document.createElement('td');
      tdRole.className = 'font-mono text-xs';
      tdRole.textContent = f.targetRole;

      const tdSubj = document.createElement('td');
      const sBadge = document.createElement('span');
      sBadge.className = 'badge badge-primary';
      sBadge.textContent = f.subject;
      tdSubj.appendChild(sBadge);

      const tdStruct = document.createElement('td');
      tdStruct.className = 'text-xs';
      const partsDesc = (f.parts || []).map((p) => `${p.name}: ${p.answer_count}×${p.marks_per_question}M`).join(' • ');
      tdStruct.textContent = `${f.totalMarks} Marks (${f.durationMinutes} min) — ${partsDesc}`;

      const tdDel = document.createElement('td');
      tdDel.style.textAlign = 'right';
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost';
      delBtn.style.cssText = 'padding:0.25rem 0.55rem;font-size:0.72rem;color:var(--error);';
      delBtn.setAttribute('data-delete-fmt', f.formatId);
      delBtn.textContent = 'Remove';
      tdDel.appendChild(delBtn);

      tr.appendChild(tdFile);
      tr.appendChild(tdRole);
      tr.appendChild(tdSubj);
      tr.appendChild(tdStruct);
      tr.appendChild(tdDel);
      fmtTbody.appendChild(tr);
    });
  }

  // Edit User Modal
  const editing = adminLocalState.editingUser;
  setVisible(root, '#adm-edit-backdrop', Boolean(editing));
  if (editing) {
    qs(root, '#edit-user-email').value = editing.email;
    qs(root, '#edit-user-name').value = editing.name;
    qs(root, '#edit-user-role').value = editing.role === 'admin' ? 'admin' : 'staff';
    qs(root, '#edit-user-pw').value = '';
    renderSubjectCheckboxes(qs(root, '#edit-user-subjects'), editing.allowedSubjects || [], 'edit');
  }

  // 3. Multi-School Tenancy & Audit Logs
  const schoolsGrid = qs(root, '[data-el="schools-grid"]');
  SCHOOL_DATA.schools.forEach((sch) => {
    const selected = appState.currentSchool.id === sch.id;
    const card = cloneTemplate('tpl-admin-school-card');
    card.setAttribute('data-select-school', sch.id);
    card.style.background = selected ? 'rgba(226,223,255,0.3)' : 'var(--surface-container-low)';
    card.style.borderColor = selected ? 'var(--primary)' : 'var(--surface-container)';
    setText(card, '[data-el="udise"]', `U-DISE: ${sch.id}`);
    setVisible(card, '[data-el="check-icon"]', selected);
    setText(card, '[data-el="name"]', sch.name);
    setText(card, '[data-el="meta"]', `${sch.district} District • ${sch.type}`);
    schoolsGrid.appendChild(card);
  });

  setText(root, '[data-el="sec1-title"]', t('Encryption in Transit & At Rest', 'தரவு பரிமாற்றம் மற்றும் சேமிப்பில் குறியாக்கம்'));
  setText(root, '[data-el="sec2-title"]', t('Role-Based Access Control (RBAC)', 'பங்கு அடிப்படையிலான அணுகல் கட்டுப்பாடு (RBAC)'));
  setText(root, '[data-el="sec3-title"]', t('Curricular Guardrail Enforcement', 'பாடத்திட்ட பாதுகாப்பு விதிகள்'));

  setText(root, '[data-el="audit-title"]', t('System Audit Trail & Security Event Logs', 'கணினி தணிக்கைப் பதிவு மற்றும் பாதுகாப்பு நிகழ்வுகள்'));
  setText(root, '[data-el="th-user"]', t('Authorized User', 'அங்கீகரிக்கப்பட்ட பயனர்'));
  setText(root, '[data-el="th-action"]', t('Action Summary', 'செயல் விவரம்'));
  setText(root, '[data-el="th-status"]', t('Status', 'நிலை'));

  const tbody = qs(root, '[data-el="audit-tbody"]');
  AUDIT_LOGS.forEach((log) => {
    const row = cloneTemplate('tpl-admin-audit-row');
    setText(row, '[data-el="id"]', log.id);
    setText(row, '[data-el="user"]', log.user);
    setText(row, '[data-el="action"]', log.action);
    setText(row, '[data-el="time"]', log.time);
    setText(row, '[data-el="ip"]', log.ip);
    setText(row, '[data-el="status"]', log.status);
    tbody.appendChild(row);
  });

  return root;
}

async function refreshAdminLists() {
  try {
    const [uRes, fRes] = await Promise.all([apiClient.listUsers(), apiClient.listPaperFormats()]);
    appState.managedUsers = uRes?.users || [];
    appState.paperFormats = fRes?.formats || [];
    triggerRender();
  } catch (err) {
    showToast(err?.message || 'Could not load admin access lists', 'error');
  }
}

export function bindAdminSecurityEvents() {
  if (adminLocalState.epoch !== appState.sessionEpoch || !adminLocalState.loadedOnce) {
    adminLocalState.epoch = appState.sessionEpoch;
    adminLocalState.loadedOnce = true;
    adminLocalState.editingUser = null;
    refreshAdminLists();
  }

  document.getElementById('adm-user-role')?.addEventListener('change', (e) => {
    const isAdm = e.target.value === 'admin';
    document.querySelectorAll('#adm-user-subjects input[type="checkbox"]').forEach((cb) => {
      if (isAdm) cb.checked = true;
    });
  });

  document.getElementById('form-add-user')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('adm-user-name')?.value?.trim();
    const email = document.getElementById('adm-user-email')?.value?.trim().toLowerCase();
    const password = document.getElementById('adm-user-pw')?.value || '';
    const role = document.getElementById('adm-user-role')?.value || 'staff';
    const allowedSubjects = role === 'admin' ? [...SUBJECTS_CATALOG] : getCheckedSubjects('#adm-user-subjects');

    if (role !== 'admin' && allowedSubjects.length === 0) {
      showToast('Please select at least one subject for this staff login.', 'warning');
      return;
    }

    try {
      await apiClient.createUser({ name, email, password, role, allowedSubjects });
      showToast(`Created login '${email}' (${role.toUpperCase()}) with access to: ${allowedSubjects.join(', ')}`, 'success');
      await refreshAdminLists();
    } catch (err) {
      showToast(err?.message || 'Failed to create login', 'error');
    }
  });

  document.querySelectorAll('[data-edit-user]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-edit-user');
      const target = (appState.managedUsers || []).find((u) => u.email === email);
      if (target) {
        adminLocalState.editingUser = target;
        triggerRender();
      }
    });
  });

  document.querySelectorAll('[data-delete-user]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-delete-user');
      try {
        await apiClient.deleteUser(email);
        showToast(`Deleted access for ${email}`, 'info');
        await refreshAdminLists();
      } catch (err) {
        showToast(err?.message || 'Could not delete user', 'error');
      }
    });
  });

  const closeEditModal = () => {
    adminLocalState.editingUser = null;
    triggerRender();
  };
  document.getElementById('btn-close-edit-user')?.addEventListener('click', closeEditModal);
  document.getElementById('btn-cancel-edit-user')?.addEventListener('click', closeEditModal);
  document.getElementById('adm-edit-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'adm-edit-backdrop') closeEditModal();
  });

  document.getElementById('form-edit-user')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('edit-user-email')?.value;
    const name = document.getElementById('edit-user-name')?.value?.trim();
    const role = document.getElementById('edit-user-role')?.value;
    const password = document.getElementById('edit-user-pw')?.value || '';
    const allowedSubjects = role === 'admin' ? [...SUBJECTS_CATALOG] : getCheckedSubjects('#edit-user-subjects');

    if (role !== 'admin' && allowedSubjects.length === 0) {
      showToast('Staff account must have at least one allotted subject.', 'warning');
      return;
    }

    try {
      await apiClient.updateUser(email, { name, role, allowedSubjects, password: password || undefined });
      adminLocalState.editingUser = null;
      showToast(`Updated permissions for ${email}`, 'success');
      await refreshAdminLists();
    } catch (err) {
      showToast(err?.message || 'Failed to update access', 'error');
    }
  });

  document.getElementById('adm-fmt-role')?.addEventListener('change', (e) => {
    adminLocalState.selectedRoleForFormat = e.target.value;
  });
  document.getElementById('adm-fmt-subject')?.addEventListener('change', (e) => {
    adminLocalState.selectedSubjectForFormat = e.target.value;
  });

  document.getElementById('form-upload-format')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('adm-fmt-file');
    const file = fileInput?.files?.[0];
    if (!file) {
      showToast('Please select a PDF or Word (.docx/.doc) file.', 'warning');
      return;
    }
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx') && !lower.endsWith('.doc')) {
      showToast('Invalid file type! Only PDF (.pdf) or Word (.docx, .doc) files are allowed.', 'error');
      return;
    }

    const targetRole = document.getElementById('adm-fmt-role')?.value || 'admin';
    const subject = document.getElementById('adm-fmt-subject')?.value || 'ALL';

    try {
      const res = await apiClient.uploadPaperFormat(file, targetRole, subject);
      showToast(`Uploaded format '${res.format.filename}' (${res.format.totalMarks}M) for ${targetRole} / ${subject}`, 'success');
      await refreshAdminLists();
    } catch (err) {
      showToast(err?.message || 'Failed to upload format', 'error');
    }
  });

  document.querySelectorAll('[data-delete-fmt]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const fmtId = btn.getAttribute('data-delete-fmt');
      try {
        await apiClient.deletePaperFormat(fmtId);
        showToast('Removed custom format. Reverted to standard board pattern.', 'info');
        await refreshAdminLists();
      } catch (err) {
        showToast(err?.message || 'Failed to remove format', 'error');
      }
    });
  });

  document.querySelectorAll('[data-select-school]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-select-school');
      const found = SCHOOL_DATA.schools.find((s) => s.id === id);
      if (found) {
        appState.currentSchool = found;
        showToast(`Switched active school tenant to: ${found.name}`, 'info');
        triggerRender();
      }
    });
  });
}
