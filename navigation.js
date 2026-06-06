// ===================== NAVIGATION =====================
let currentPage = 'dashboard';

function navigate(page, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-'+page).classList.add('active');
  if (el) el.classList.add('active');
  currentPage = page;
  const titles = {
    dashboard:'Dashboard', transactions:'Transactions', budget:'Budget Planner',
    savings:'Savings Goals', investments:'Investments', debt:'Debt & EMI',
    subscriptions:'Subscriptions', reports:'Reports'
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;
  closeSidebar();
  renderPage(page);
}

function renderPage(page) {
  const fn = {
    dashboard: renderDashboard, transactions: renderTransactions, budget: renderBudget,
    savings: renderSavings, investments: renderInvestments, debt: renderDebt,
    subscriptions: renderSubscriptions, reports: renderReports
  };
  if (fn[page]) fn[page]();
}

function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('show');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('show');
}
