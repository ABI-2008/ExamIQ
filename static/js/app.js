import { apiClient } from './api/client.js';
import { bindHeaderEvents, renderHeader } from './components/header.js';
import { bindSearchModalEvents, renderSearchModal } from './components/searchModal.js';
import { bindSidebarEvents, renderSidebar } from './components/sidebar.js';
import { appState, isTabAllowed, registerRenderer, renderToasts, restoreUserSession, signOutSession, triggerRender } from './state.js';

import { bindAdminSecurityEvents, renderAdminSecurityView } from './views/adminSecurityView.js';
import { bindAnswerEvaluationEvents, renderAnswerEvaluationView } from './views/answerEvaluationView.js';
import { bindApiExplorerEvents, renderApiExplorerView } from './views/apiExplorerView.js';
import { bindAssessmentsEvents, renderAssessmentsView } from './views/assessmentsView.js';
import { bindDashboardEvents, renderDashboardView } from './views/dashboardView.js';
import { bindLoginEvents, renderLoginView } from './views/loginView.js';
import { bindMarksManagementEvents, renderMarksManagementView } from './views/marksManagementView.js';
import { bindPaperGeneratorEvents, renderPaperGeneratorView } from './views/paperGeneratorView.js';
import { bindQuestionBankEvents, renderQuestionBankView } from './views/questionBankView.js';
import { bindRemedialLearningEvents, renderRemedialLearningView } from './views/remedialLearningView.js';
import { bindReportsAnalyticsEvents, renderReportsAnalyticsView } from './views/reportsAnalyticsView.js';
import { bindResourceHubEvents, renderResourceHubView } from './views/resourceHubView.js';
import { bindStudentLearningDnaEvents, renderStudentLearningDnaView } from './views/studentLearningDnaView.js';
import { bindTeachingProgressEvents, renderTeachingProgressView } from './views/teachingProgressView.js';
import { bindVocationalModuleEvents, renderVocationalModuleView } from './views/vocationalModuleView.js';

const VIEW_REGISTRY = {
  dashboard: { render: renderDashboardView, bind: bindDashboardEvents },
  'teaching-progress': { render: renderTeachingProgressView, bind: bindTeachingProgressEvents },
  'resource-hub': { render: renderResourceHubView, bind: bindResourceHubEvents },
  'question-bank': { render: renderQuestionBankView, bind: bindQuestionBankEvents },
  'paper-generator': { render: renderPaperGeneratorView, bind: bindPaperGeneratorEvents },
  'tests-and-assessments': { render: renderAssessmentsView, bind: bindAssessmentsEvents },
  'answer-evaluation': { render: renderAnswerEvaluationView, bind: bindAnswerEvaluationEvents },
  'marks-management': { render: renderMarksManagementView, bind: bindMarksManagementEvents },
  'student-insights': { render: renderStudentLearningDnaView, bind: bindStudentLearningDnaEvents },
  'remedial-and-homework': { render: renderRemedialLearningView, bind: bindRemedialLearningEvents },
  'vocational-module': { render: renderVocationalModuleView, bind: bindVocationalModuleEvents },
  'reports-center': { render: renderReportsAnalyticsView, bind: bindReportsAnalyticsEvents },
  'admin-and-security': { render: renderAdminSecurityView, bind: bindAdminSecurityEvents },
  'api-explorer': { render: renderApiExplorerView, bind: bindApiExplorerEvents }
};

import { clearChildren, cloneTemplate, qs } from './utils/dom.js';

let lastRenderedTab = null;
let lastLoggedIn = null;

function renderApp() {
  const appRoot = document.getElementById('app-root');
  const modalRoot = document.getElementById('modal-root');
  if (!appRoot || !modalRoot) return;

  document.documentElement.lang = appState.language;

  if (!appState.isLoggedIn) {
    const loginNode = renderLoginView();
    if (lastLoggedIn === false) {
      loginNode.classList.add('no-reanimate');
    }
    lastLoggedIn = false;
    lastRenderedTab = null;

    appRoot.replaceChildren(loginNode);
    clearChildren(modalRoot);
    bindLoginEvents();
    renderToasts();
    return;
  }

  const guardedTab = isTabAllowed(appState.activeTab) ? appState.activeTab : 'dashboard';
  const activeView = VIEW_REGISTRY[guardedTab] || VIEW_REGISTRY.dashboard;
  const isNewRoute = lastLoggedIn !== true || lastRenderedTab !== guardedTab;
  const prevSidebarScroll = document.querySelector('.sidebar-nav')?.scrollTop || 0;
  const prevWindowScroll = window.scrollY || 0;

  const shell = cloneTemplate('tpl-app-shell');

  qs(shell, '[data-slot="sidebar"]')?.replaceWith(renderSidebar());
  qs(shell, '[data-slot="header"]')?.replaceWith(renderHeader());
  const mainEl = qs(shell, '[data-slot="main"]');
  if (mainEl) {
    if (!isNewRoute) mainEl.classList.add('no-reanimate');
    mainEl.replaceChildren(activeView.render());
  }

  appRoot.replaceChildren(shell);

  const sidebarNav = appRoot.querySelector('.sidebar-nav');
  if (sidebarNav && prevSidebarScroll > 0) {
    sidebarNav.scrollTop = prevSidebarScroll;
  }
  if (!isNewRoute && prevWindowScroll > 0) {
    window.scrollTo(0, prevWindowScroll);
  }

  lastLoggedIn = true;
  lastRenderedTab = guardedTab;

  const modalNode = renderSearchModal();
  if (modalNode) {
    modalRoot.replaceChildren(modalNode);
  } else {
    clearChildren(modalRoot);
  }

  bindSidebarEvents();
  bindHeaderEvents();
  activeView.bind();
  bindSearchModalEvents();
  renderToasts();
}

registerRenderer(renderApp);

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (appState.isLoggedIn) {
      appState.searchModalOpen = !appState.searchModalOpen;
      triggerRender();
    }
  } else if (e.key === 'Escape') {
    if (appState.searchModalOpen || appState.notificationsOpen || appState.headerMenuOpen) {
      appState.searchModalOpen = false;
      appState.notificationsOpen = false;
      appState.headerMenuOpen = null;
      triggerRender();
    }
  }
});

document.addEventListener('click', (e) => {
  if ((appState.notificationsOpen || appState.headerMenuOpen) && !e.target.closest('[data-header-dropdown]')) {
    appState.notificationsOpen = false;
    appState.headerMenuOpen = null;
    triggerRender();
  }
});

document.addEventListener('DOMContentLoaded', async () => {
  await apiClient.detectLiveBackend();
  appState.apiMode = localStorage.getItem('examiq_api_mode') || 'mock';
  const restored = restoreUserSession();
  if (restored && appState.apiMode === 'live') {
    const valid = await apiClient.verifySession();
    if (!valid) {
      signOutSession();
      return;
    }
  }
  renderApp();
});
