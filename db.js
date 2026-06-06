// ===================== DATA STORE =====================
const DB = {
  get(key) { try { return JSON.parse(localStorage.getItem('ff_'+key)) || null; } catch { return null; } },
  set(key, val) { localStorage.setItem('ff_'+key, JSON.stringify(val)); },
};

// ===================== INIT DATA =====================
function initData() {
  if (!DB.get('seeded')) {
    DB.set('transactions', []);
    DB.set('budgets', []);
    DB.set('goals', []);
    DB.set('investments', []);
    DB.set('debts', []);
    DB.set('subscriptions', []);
    DB.set('seeded', true);
  }
}

// ===================== UTILITY =====================
function nextMonth(offset) {
  const d = new Date(); d.setDate(d.getDate() + offset + 5);
  return d.toISOString().split('T')[0];
}

function uid() { return Date.now().toString(36) + Math.random().toString(36).substr(2,5); }

function fmt(n, currency=true) {
  if (currency) return '₹' + Math.abs(n).toLocaleString('en-IN', {maximumFractionDigits:0});
  return n.toLocaleString('en-IN', {maximumFractionDigits:2});
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}
