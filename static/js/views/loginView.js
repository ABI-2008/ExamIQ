import { apiClient } from '../api/client.js';
import {
  appState,
  applyUserSession,
  setLanguage,
  showToast,
  t,
  triggerRender
} from '../state.js';
import { cloneTemplate, qs, setText, setVisible } from '../utils/dom.js';

let loginState = {
  mode: 'signin',
  email: 'admin@gmail.com',
  password: 'admin@123',
  showPassword: false,
  rememberTerminal: true,
  loading: false,
  regName: '',
  regEmail: '',
  regPassword: '',
  regSubject: 'Tamil',
  regClasses: ['12-A'],
  regOtherClasses: '',
  regLoading: false
};

export function renderLoginView() {
  const root = cloneTemplate('tpl-login');

  setText(root, '[data-el="login-suite"]', t('School Portal', 'பள்ளி தளம்'));

  qs(root, '#login-lang-en')?.classList.toggle('active-white', appState.language === 'en');
  qs(root, '#login-lang-ta')?.classList.toggle('active-white', appState.language === 'ta');

  const isSignup = loginState.mode === 'signup';
  setVisible(root, '#panel-auth-signin', !isSignup);
  setVisible(root, '#panel-auth-signup', isSignup);

  setText(
    root,
    '[data-el="top-switch-prompt"]',
    isSignup ? t('Already have an account?', 'ஏற்கனவே கணக்கு உள்ளதா?') : t("Don't have an account?", 'புதிய ஆசிரியரா?')
  );
  setText(
    root,
    '[data-el="top-switch-btn"]',
    isSignup ? t('Log In', 'உள்நுழை') : t('Sign Up', 'பதிவு செய்க')
  );

  setText(root, '[data-el="login-heading"]', t('Log in', 'உள்நுழைக'));
  setText(root, '[data-el="login-quick-label"]', t('Quick Select Teacher / Admin', 'ஆசிரியர் / நிர்வாகி தேர்வு'));
  setText(root, '[data-el="email-label"]', t('Email Address', 'மின்னஞ்சல்'));
  setText(root, '[data-el="pw-label"]', t('Password', 'கடவுச்சொல்'));

  const demoSel = qs(root, '#login-demo-select');
  if (demoSel) {
    const matchedOpt = Array.from(demoSel.options).find((opt) => opt.value.startsWith(`${loginState.email}|`));
    if (matchedOpt) demoSel.value = matchedOpt.value;
  }

  const emailEl = qs(root, '#login-email');
  const pwEl = qs(root, '#login-password');
  if (emailEl) emailEl.value = loginState.email;
  if (pwEl) {
    pwEl.type = loginState.showPassword ? 'text' : 'password';
    pwEl.value = loginState.password;
  }

  setText(root, '[data-el="pw-eye-icon"]', loginState.showPassword ? 'visibility_off' : 'visibility');
  setText(root, '[data-el="login-forgot"]', t('Forgot Password?', 'கடவுச்சொல் மறந்துவிட்டதா?'));

  const submitBtn = qs(root, '[data-el="login-submit-btn"]');
  if (submitBtn) submitBtn.disabled = Boolean(loginState.loading);
  setVisible(root, '[data-el="login-spinner"]', loginState.loading);
  setText(root, '[data-el="login-submit-label"]', t('Log In', 'உள்நுழைக'));

  // Teacher Sign Up fields
  setText(root, '[data-el="reg-heading"]', t('Sign Up', 'ஆசிரியர் பதிவு'));
  setText(root, '[data-el="reg-subheading"]', t('Register your teacher email and subject', 'உங்கள் மின்னஞ்சல் மற்றும் பாடத்தைத் தேர்ந்தெடுக்கவும்'));
  setText(root, '[data-el="reg-name-label"]', t('Full Name', 'முழுப் பெயர்'));
  setText(root, '[data-el="reg-email-label"]', t('Teacher Email Address', 'ஆசிரியர் மின்னஞ்சல்'));
  setText(root, '[data-el="reg-pw-label"]', t('Password', 'கடவுச்சொல்'));
  setText(root, '[data-el="reg-subj-label"]', t('Subject', 'பாடம்'));
  setText(root, '[data-el="reg-classes-label"]', t('Classes Taught', 'வகுப்புகள்'));
  setText(root, '[data-el="reg-other-classes-label"]', t('Other class/section(s) (comma-separated)', 'மற்ற வகுப்பு/பிரிவுகள் (காற்புள்ளியால் பிரிக்கவும்)'));
  const otherClassesEl = qs(root, '#reg-other-classes');
  if (otherClassesEl) {
    otherClassesEl.value = loginState.regOtherClasses;
    otherClassesEl.placeholder = t('e.g. 11-A, 11-B', 'உதா. 11-A, 11-B');
    otherClassesEl.setAttribute('aria-label', t('Other class or section names, comma-separated', 'மற்ற வகுப்பு அல்லது பிரிவு பெயர்கள், காற்புள்ளியால் பிரிக்கவும்'));
  }

  const regNameEl = qs(root, '#reg-name');
  const regEmailEl = qs(root, '#reg-email');
  const regPwEl = qs(root, '#reg-password');
  const regSubjEl = qs(root, '#reg-subject');
  if (regNameEl) regNameEl.value = loginState.regName;
  if (regEmailEl) regEmailEl.value = loginState.regEmail;
  if (regPwEl) regPwEl.value = loginState.regPassword;
  if (regSubjEl) regSubjEl.value = loginState.regSubject;

  root.querySelectorAll('#reg-classes-wrap input[type="checkbox"]').forEach((cb) => {
    cb.checked = loginState.regClasses.includes(cb.value);
  });

  const regBtn = qs(root, '[data-el="reg-submit-btn"]');
  if (regBtn) regBtn.disabled = Boolean(loginState.regLoading);
  setVisible(root, '[data-el="reg-spinner"]', loginState.regLoading);
  setText(root, '[data-el="reg-submit-label"]', t('Create Account & Enter Subject', 'கணக்கை உருவாக்கி தொடங்குக'));

  return root;
}

export function bindLoginEvents() {
  document.getElementById('login-lang-en')?.addEventListener('click', () => setLanguage('en'));
  document.getElementById('login-lang-ta')?.addEventListener('click', () => setLanguage('ta'));

  const switchAuthMode = () => {
    loginState.mode = loginState.mode === 'signup' ? 'signin' : 'signup';
    triggerRender();
  };
  document.getElementById('btn-top-auth-switch')?.addEventListener('click', switchAuthMode);
  document.querySelector('[data-el="top-switch-prompt"]')?.addEventListener('click', switchAuthMode);

  document.getElementById('login-demo-select')?.addEventListener('change', (e) => {
    const [em, pw] = String(e.target.value || '').split('|');
    if (em && pw) {
      loginState.email = em;
      loginState.password = pw;
      const emailEl = document.getElementById('login-email');
      const pwEl = document.getElementById('login-password');
      if (emailEl) emailEl.value = em;
      if (pwEl) pwEl.value = pw;
    }
  });

  const emailEl = document.getElementById('login-email');
  const pwEl = document.getElementById('login-password');

  emailEl?.addEventListener('input', (e) => { loginState.email = e.target.value; });
  pwEl?.addEventListener('input', (e) => { loginState.password = e.target.value; });

  document.getElementById('btn-toggle-pw')?.addEventListener('click', () => {
    loginState.showPassword = !loginState.showPassword;
    triggerRender();
  });

  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (loginState.email || '').trim().toLowerCase();
    const password = loginState.password || '';

    loginState.loading = true;
    triggerRender();
    try {
      const res = await apiClient.login({
        schoolCode: appState.currentSchool.id,
        userIdentity: email,
        password
      });
      applyUserSession(res.user);
      // Pre-load uploaded paper formats
      apiClient.listPaperFormats().then((fmtRes) => {
        appState.paperFormats = fmtRes?.formats || [];
        triggerRender();
      }).catch(() => {});
      const subjList = (res.user?.allowedSubjects || []).join(', ');
      showToast(
        res.user?.role === 'admin'
          ? `Signed in as Administrator (${res.user.name}) — Full Access`
          : `Signed in as ${res.user.name} — Subject Access: ${subjList}`,
        'success'
      );
    } catch (err) {
      showToast(err?.message || 'Invalid email or password', 'error');
    } finally {
      loginState.loading = false;
      triggerRender();
    }
  });

  // Teacher Sign Up handlers
  document.getElementById('reg-name')?.addEventListener('input', (e) => { loginState.regName = e.target.value; });
  document.getElementById('reg-email')?.addEventListener('input', (e) => { loginState.regEmail = e.target.value; });
  document.getElementById('reg-password')?.addEventListener('input', (e) => { loginState.regPassword = e.target.value; });
  document.getElementById('reg-subject')?.addEventListener('change', (e) => { loginState.regSubject = e.target.value; });
  document.getElementById('reg-other-classes')?.addEventListener('input', (e) => { loginState.regOtherClasses = e.target.value; });
  document.querySelectorAll('#reg-classes-wrap input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      loginState.regClasses = Array.from(document.querySelectorAll('#reg-classes-wrap input[type="checkbox"]:checked')).map((el) => el.value);
    });
  });

  document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (loginState.regName || '').trim();
    const email = (loginState.regEmail || '').trim().toLowerCase();
    const password = loginState.regPassword || '';
    const subject = loginState.regSubject || 'Tamil';
    const additionalClasses = loginState.regOtherClasses.split(',').map((className) => className.trim()).filter(Boolean);
    const classesAssigned = [...new Set([...loginState.regClasses, ...additionalClasses])];
    if (!classesAssigned.length) classesAssigned.push('12-A');

    loginState.regLoading = true;
    triggerRender();
    try {
      const res = await apiClient.register({
        name,
        email,
        password,
        subject,
        allowedSubjects: [subject],
        classesAssigned
      });
      loginState.mode = 'signin';
      loginState.email = email;
      loginState.password = password;
      applyUserSession(res.user);
      showToast(`Welcome ${res.user.name}! Redirected to ${subject}.`, 'success');
    } catch (err) {
      showToast(err?.message || 'Could not create teacher account', 'error');
    } finally {
      loginState.regLoading = false;
      triggerRender();
    }
  });
}
