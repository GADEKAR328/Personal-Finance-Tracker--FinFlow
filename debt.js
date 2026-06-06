// ===================== DEBT =====================
function renderDebt() {
  const debts = DB.get('debts') || [];
  const totalDebt = debts.reduce((s,d)=>s+d.outstanding,0);
  const totalEMI = debts.reduce((s,d)=>s+d.emi,0);

  document.getElementById('debtStats').innerHTML = `
    <div class="stat-card red"><div class="stat-icon">💳</div><div class="stat-label">Total Outstanding</div><div class="stat-val">${fmt(totalDebt)}</div></div>
    <div class="stat-card amber"><div class="stat-icon">📅</div><div class="stat-label">Monthly EMI</div><div class="stat-val">${fmt(totalEMI)}</div></div>
    <div class="stat-card blue"><div class="stat-icon">📊</div><div class="stat-label">Active Loans</div><div class="stat-val">${debts.length}</div></div>
  `;

  if (!debts.length) {
    document.getElementById('debtGrid').innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🎉</div><h3>Debt free!</h3><p>No active loans or EMIs</p><button class="btn-outline" onclick="openModal('debt')">Track a Debt</button></div>`;
    return;
  }

  const typeColors = { 'home-loan':'red', 'car-loan':'amber', 'personal-loan':'purple', 'education-loan':'blue', 'credit-card':'red', 'other':'cyan' };
  const typeLabel = { 'home-loan':'Home Loan','car-loan':'Car Loan','personal-loan':'Personal','education-loan':'Education','credit-card':'Credit Card','other':'Other' };

  document.getElementById('debtGrid').innerHTML = debts.map(d => {
    const paid = d.principal - d.outstanding;
    const pct = (paid/d.principal)*100;
    const c = typeColors[d.type]||'blue';
    return `<div class="debt-card">
      <div class="debt-header">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="stat-icon" style="background:var(--${c}-dim);width:36px;height:36px;border-radius:8px;font-size:16px">${d.icon}</div>
          <div class="debt-name">${d.name}</div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="tx-act-btn edit" onclick="editDebt('${d.id}')">✏️</button>
          <button class="tx-act-btn del" onclick="deleteDebt('${d.id}')">🗑</button>
        </div>
      </div>
      <span class="debt-type" style="background:var(--${c}-dim);color:var(--${c});margin-bottom:12px;display:inline-block">${typeLabel[d.type]}</span>
      <div class="debt-stats">
        <div class="debt-stat-item"><div class="debt-stat-label">Principal</div><div class="debt-stat-val">${fmt(d.principal)}</div></div>
        <div class="debt-stat-item"><div class="debt-stat-label">Outstanding</div><div class="debt-stat-val" style="color:var(--red)">${fmt(d.outstanding)}</div></div>
        <div class="debt-stat-item"><div class="debt-stat-label">Monthly EMI</div><div class="debt-stat-val">${fmt(d.emi)}</div></div>
        <div class="debt-stat-item"><div class="debt-stat-label">Interest Rate</div><div class="debt-stat-val">${d.rate}% p.a.</div></div>
      </div>
      <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px">Repaid: ${pct.toFixed(1)}%</div>
      <div class="progress-bar"><div class="progress-fill progress-green" style="width:${pct}%"></div></div>
    </div>`;
  }).join('');
}

function deleteDebt(id) {
  if (!confirm('Delete this debt?')) return;
  DB.set('debts', (DB.get('debts')||[]).filter(d=>d.id!==id));
  renderDebt(); toast('Debt removed', 'success');
}

function editDebt(id) {
  const d = (DB.get('debts')||[]).find(d=>d.id===id);
  if (d) openModal('debt', d);
}
