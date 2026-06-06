// ===================== TRANSACTIONS =====================
let txFilter = 'all';

function setFilter(el, filter) {
  document.querySelectorAll('#txFilters .filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active'); txFilter = filter; renderTransactions();
}

const CATS = ['Salary','Freelance','Business','Investment','Other Income','Housing','Food','Transport','Entertainment','Health','Shopping','Utilities','Education','Personal Care','Travel','Insurance','Other'];
const CAT_ICONS = {
  Salary:'💼', Freelance:'💻', Business:'📊', Investment:'📈', 'Other Income':'💰',
  Housing:'🏠', Food:'🍽️', Transport:'🚗', Entertainment:'🎮', Health:'💊',
  Shopping:'🛍️', Utilities:'⚡', Education:'📚', 'Personal Care':'✨', Travel:'✈️',
  Insurance:'🛡️', Other:'📌'
};
const CAT_COLORS = {
  Housing:'#60a5fa', Food:'#fbbf24', Transport:'#22d3ee', Entertainment:'#a78bfa', Health:'#63c598',
  Shopping:'#f87171', Utilities:'#fb923c', Salary:'#63c598', Freelance:'#60a5fa', Investment:'#22d3ee'
};

function renderTransactions() {
  const txs = DB.get('transactions') || [];
  const search = document.getElementById('txSearch').value.toLowerCase();
  const catFilter = document.getElementById('txCatFilter').value;
  const cats = [...new Set(txs.map(t=>t.category))].sort();
  const sel = document.getElementById('txCatFilter');
  const current = sel.value;
  sel.innerHTML = '<option value="">All Categories</option>' + cats.map(c=>`<option value="${c}" ${c===current?'selected':''}>${c}</option>`).join('');

  const filtered = txs.filter(t => {
    if (txFilter !== 'all' && t.type !== txFilter) return false;
    if (catFilter && t.category !== catFilter) return false;
    if (search && !t.name.toLowerCase().includes(search) && !t.category.toLowerCase().includes(search)) return false;
    return true;
  }).sort((a,b) => new Date(b.date)-new Date(a.date));

  document.getElementById('txList').innerHTML = filtered.length
    ? filtered.map(t => txCard(t)).join('')
    : '<div class="empty-state"><div class="empty-icon">🔍</div><h3>No transactions found</h3><p>Try changing filters</p></div>';
}

function txCard(t) {
  const catColor = CAT_COLORS[t.category] || '#8899bb';
  return `<div class="tx-item" onclick="editTx('${t.id}')">
    <div class="tx-icon" style="background:${catColor}22">${t.icon || CAT_ICONS[t.category] || '💳'}</div>
    <div class="tx-info">
      <div class="tx-name">${t.name}</div>
      <div class="tx-meta">${formatDate(t.date)}<span class="tx-cat" style="background:${catColor}22;color:${catColor}">${t.category}</span></div>
    </div>
    <div class="tx-amount ${t.type}">${t.type==='income'?'+':'-'}${fmt(t.amount)}</div>
    <div class="tx-actions">
      <button class="tx-act-btn edit" onclick="event.stopPropagation();editTx('${t.id}')">✏️</button>
      <button class="tx-act-btn del" onclick="event.stopPropagation();deleteTx('${t.id}')">🗑</button>
    </div>
  </div>`;
}

function deleteTx(id) {
  if (!confirm('Delete this transaction?')) return;
  const txs = (DB.get('transactions')||[]).filter(t => t.id !== id);
  DB.set('transactions', txs);
  renderPage(currentPage);
  toast('Transaction deleted', 'success');
}

function editTx(id) {
  const tx = (DB.get('transactions')||[]).find(t => t.id === id);
  if (tx) openModal('transaction', tx);
}
