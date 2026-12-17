import { SCHOOL_DATA } from '../data/mockData.js';
import { SUBJECT_META } from '../data/subjectData.js';
import {
  appState,
  setActiveTab,
  setLanguage,
  signOutSession,
  t,
  triggerRender
} from '../state.js';
import { cloneTemplate, qs, setText, setVisible } from '../utils/dom.js';

export function renderHeader() {
  const root = cloneTemplate('tpl-header');
  const user = appState.currentUser || SCHOOL_DATA.currentUser;
  const unreadCount = appState.notifications.filter((n) => n.unread).length;
  const subjMeta = SUBJECT_META[appState.activeSubject] || {};
  const subjLabel = appState.isAdmin
    ? `Admin • ${appState.activeSubject}`
    : (appState.allowedSubjects || [appState.activeSubject]).join(', ');

  setText(
    root,
    '[data-el="header-greeting"]',
    t(
      `Hello, ${user.name || `${appState.activeSubject} Staff`}`,
      `வணக்கம், ${user.nameTamil || user.name || `${subjMeta.tamil || appState.activeSubject} ஆசிரியர்`}`
    )
  );
  setText(
    root,
    '[data-el="header-subline"]',
    t(
      `${appState.currentClass.name} • ${subjMeta.tamil ? `${appState.activeSubject} (${subjMeta.tamil})` : appState.activeSubject} • Academic Year 2025-26`,
      `${appState.currentClass.name} • ${subjMeta.tamil || appState.activeSubject} • கல்வியாண்டு 2025-26`
    )
  );

  // Quick EN | தமிழ் segmented toggle
  qs(root, '#btn-lang-en')?.classList.toggle('active-white', appState.language === 'en');
  qs(root, '#btn-lang-ta')?.classList.toggle('active-white', appState.language === 'ta');

  // Notifications dropdown
  setVisible(root, '[data-el="notif-dot"]', unreadCount > 0);
  setVisible(root, '[data-el="notif-menu"]', appState.notificationsOpen);
  setText(root, '[data-el="notif-title"]', t('Notifications', 'அறிவிப்புகள்'));
  setText(root, '#btn-mark-all-read', t('Mark all read', 'அனைத்தும் படிக்கப்பட்டது'));

  const notifList = qs(root, '[data-el="notif-list"]');
  appState.notifications.forEach((n) => {
    const item = cloneTemplate('tpl-header-notif-item');
    setVisible(item, '[data-el="unread-dot"]', n.unread);
    setText(item, '[data-el="notif-item-title"]', n.title);
    setText(item, '[data-el="notif-item-time"]', n.time);
    setText(item, '[data-el="notif-item-desc"]', n.desc);
    notifList.appendChild(item);
  });

  // Profile dropdown
  const profileBtn = qs(root, '#btn-header-profile');
  profileBtn?.setAttribute('aria-expanded', appState.headerMenuOpen === 'profile' ? 'true' : 'false');
  setText(root, '[data-el="user-initials"]', user.initials || 'IQ');

  setVisible(root, '[data-el="profile-menu"]', appState.headerMenuOpen === 'profile');
  setText(root, '[data-el="menu-user-name"]', t(user.name, user.nameTamil || user.name));
  setText(
    root,
    '[data-el="menu-user-role"]',
    appState.isAdmin
      ? t('Principal / System Administrator (All Subjects)', 'முதல்வர் / நிர்வாகி')
      : t(`Subject Staff • ${subjLabel}`, `பாட ஆசிரியர் • ${subjLabel}`)
  );
  setText(root, '[data-el="menu-school-name"]', appState.currentSchool.name);
  setText(root, '[data-el="menu-class-badge"]', `${appState.currentClass.name} • ${appState.activeSubject}`);
  setText(root, '[data-el="menu-search-label"]', t('Quick Search (Ctrl+K)', 'விரைவு தேடல் (Ctrl+K)'));
  setVisible(root, '#btn-profile-admin', Boolean(appState.isAdmin));
  setText(root, '[data-el="menu-admin-label"]', t('Admin Access & Format Settings', 'நிர்வாக அணுகல் & அமைப்புகள்'));
  setText(root, '[data-el="menu-signout-label"]', t('Switch Account / Sign Out', 'கணக்கை மாற்று / வெளியேறு'));

  return root;
}

export function bindHeaderEvents() {
  document.getElementById('btn-mobile-menu')?.addEventListener('click', () => {
    appState.mobileSidebarOpen = !appState.mobileSidebarOpen;
    triggerRender();
  });

  document.getElementById('btn-lang-ta')?.addEventListener('click', () => setLanguage('ta'));
  document.getElementById('btn-lang-en')?.addEventListener('click', () => setLanguage('en'));

  document.getElementById('btn-header-profile')?.addEventListener('click', (e) => {
    e.stopPropagation();
    appState.notificationsOpen = false;
    appState.headerMenuOpen = appState.headerMenuOpen === 'profile' ? null : 'profile';
    triggerRender();
  });

  document.getElementById('btn-profile-search')?.addEventListener('click', () => {
    appState.searchModalOpen = true;
    appState.headerMenuOpen = null;
    appState.notificationsOpen = false;
    triggerRender();
  });

  document.getElementById('btn-profile-admin')?.addEventListener('click', () => {
    setActiveTab('admin-and-security');
  });

  document.getElementById('btn-header-signout')?.addEventListener('click', () => {
    signOutSession();
  });

  document.getElementById('btn-notifications')?.addEventListener('click', (e) => {
    e.stopPropagation();
    appState.headerMenuOpen = null;
    appState.notificationsOpen = !appState.notificationsOpen;
    triggerRender();
  });

  document.getElementById('btn-mark-all-read')?.addEventListener('click', () => {
    appState.notifications = appState.notifications.map((n) => ({ ...n, unread: false }));
    appState.notificationsOpen = false;
    triggerRender();
  });
}
