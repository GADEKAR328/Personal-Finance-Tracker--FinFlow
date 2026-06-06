// ===================== BUDGET =====================
function renderBudget() {
  const budgets = DB.get('budgets') || [];
  const txs = DB.get('transactions') || [];
  const now = new Date(); const m = now.getMonth(); const y = now.getFullYear();
  const thisMonthExp = txs.filter(t => t.type==='expense' && (() => { const d=new Date(t.date); return d.getMonth()===m && d.getFullYear()===y; })());

  if (!budgets.length) {
    document.getElementById('budgetGrid').innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">📋</div><h3>No budgets set</h3><p>Set monthly budgets for each category</p><button class="btn-outline" onclick="openModal('budget')">Add Budget</button></div>`;
    return;
  }
  document.getElementById('budgetGrid').innerHTML = budgets.map(b => {
    const spent = thisMonthExp.filter(t=>t.category===b.category).reduce((s,t)=>s+t.amount,0);
    const pct = Math.min((spent/b.allocated)*100, 100);
    const over = spent > b.allocated;
    const progressClass = pct >= 100 ? 'progress-red' : pct >= 80 ? 'progress-amber' : 'progress-green';
    return `<div class="budget-card">
      <div class="budget-header">
        <div class="budget-icon" style="background:var(--${b.color||'blue'}-dim)">${b.icon}</div>
        <div>
          <div class="budget-name">${b.category}</div>
          ${over?`<span class="overspend-badge">⚠ Overspent by ${fmt(spent-b.allocated)}</span>`:''}
        </div>
        <div style="margin-left:auto;display:flex;gap:6px">
          <button class="tx-act-btn edit" onclick="editBudget('${b.id}')">✏️</button>
          <button class="tx-act-btn del" onclick="deleteBudget('${b.id}')">🗑</button>
        </div>
      </div>
      <div class="budget-amounts"><span>${fmt(spent)} spent</span><span>${fmt(b.allocated)} budget</span></div>
      <div class="progress-bar"><div class="progress-fill ${progressClass}" style="width:${pct}%"></div></div>
      <div class="budget-pct" style="color:${over?'var(--red)':pct>=80?'var(--amber)':'var(--accent)'}">${pct.toFixed(1)}%</div>
    </div>`;
  }).join('');
}

function deleteBudget(id) {
  if (!confirm('Delete this budget?')) return;
  DB.set('budgets', (DB.get('budgets')||[]).filter(b=>b.id!==id));
  renderBudget(); toast('Budget deleted', 'success');
}

function editBudget(id) {
  const b = (DB.get('budgets')||[]).find(b=>b.id===id);
  if (b) openModal('budget', b);
}
