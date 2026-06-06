// ===================== THEME =====================
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('themeIcon').textContent = isDark ? '☀️' : '🌙';
  document.getElementById('themeLabel').textContent = isDark ? 'Light Mode' : 'Dark Mode';
  DB.set('theme', isDark ? 'light' : 'dark');
  setTimeout(() => renderPage(currentPage), 50);
}

// ===================== TOAST =====================
function toast(message, type='success') {
  const icons = { success:'✅', error:'❌', warning:'⚠️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]||'ℹ️'}</span> ${message}`;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ===================== INIT =====================
initData();

const savedTheme = DB.get('theme');
if (savedTheme) {
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('themeIcon').textContent = savedTheme === 'light' ? '☀️' : '🌙';
  document.getElementById('themeLabel').textContent = savedTheme === 'light' ? 'Light Mode' : 'Dark Mode';
}

renderDashboard();

// Sub renewal badge
const subs = DB.get('subscriptions') || [];
const soon = subs.filter(s => {
  const d = new Date(s.renewal);
  return (d - new Date()) / 86400000 <= 7 && (d - new Date()) / 86400000 >= 0;
});
if (soon.length) {
  const badge = document.createElement('span');
  badge.className = 'nav-badge';
  badge.textContent = soon.length;
  document.getElementById('sub-nav-item').appendChild(badge);
}
