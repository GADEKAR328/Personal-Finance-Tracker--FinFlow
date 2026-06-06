// ===================== SUBSCRIPTIONS =====================
function renderSubscriptions() {
  const subs = DB.get('subscriptions') || [];
  const today = new Date();
  const soon = subs.filter(s => { const d=new Date(s.renewal); return (d-today)/86400000 <= 7; });

  document.getElementById('subAlerts').innerHTML = soon.length
    ? `<div style="background:var(--amber-dim);border:1px solid rgba(251,191,36,0.3);border-radius:var(--radius-sm);padding:12px 16px;font-size:13px;color:var(--amber);display:flex;align-items:center;gap:8px">⚠️ <b>${soon.length} subscription${soon.length>1?'s':''}</b> renewing within 7 days: ${soon.map(s=>s.name).join(', ')}</div>` : '';

  const monthly = subs.filter(s=>s.cycle==='monthly').reduce((s,x)=>s+x.price,0);
  const yearly = subs.filter(s=>s.cycle==='yearly').reduce((s,x)=>s+x.price,0);
  const total = monthly + yearly/12;
  const colors = { red:'#f87171', green:'#63c598', blue:'#60a5fa', cyan:'#22d3ee', amber:'#fbbf24', purple:'#a78bfa' };

  if (!subs.length) {
    document.getElementById('subGrid').innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🔄</div><h3>No subscriptions</h3><p>Track your recurring payments</p><button class="btn-outline" onclick="openModal('subscription')">Add Subscription</button></div>`;
    return;
  }

  document.getElementById('subGrid').innerHTML = subs.map(s => {
    const daysLeft = Math.ceil((new Date(s.renewal)-today)/86400000);
    const renewClass = daysLeft <= 0 ? 'renewal-overdue' : daysLeft <= 7 ? 'renewal-soon' : '';
    const renewText = daysLeft <= 0 ? 'Overdue!' : daysLeft === 0 ? 'Today!' : `In ${daysLeft} days`;
    const c = colors[s.color] || '#63c598';
    return `<div class="sub-card" style="border-top:3px solid ${c}">
      <div class="sub-top">
        <div class="sub-logo" style="background:${c}22">${s.icon}</div>
        <div><div class="sub-name">${s.name}</div><div class="sub-cycle">${s.cycle==='monthly'?'Monthly':'Yearly'}</div></div>
        <div style="margin-left:auto;display:flex;gap:4px">
          <button class="tx-act-btn edit" onclick="editSub('${s.id}')">✏️</button>
          <button class="tx-act-btn del" onclick="deleteSub('${s.id}')">🗑</button>
        </div>
      </div>
      <div class="sub-price" style="color:${c}">${fmt(s.price)}<span style="font-size:13px;font-weight:400;color:var(--text-muted)">/${s.cycle==='monthly'?'mo':'yr'}</span></div>
      <div class="sub-renewal ${renewClass}">🗓 Renews: ${renewText}</div>
    </div>`;
  }).join('');
}

function deleteSub(id) {
  if (!confirm('Delete this subscription?')) return;
  DB.set('subscriptions', (DB.get('subscriptions')||[]).filter(s=>s.id!==id));
  renderSubscriptions(); toast('Subscription removed', 'success');
}

function editSub(id) {
  const s = (DB.get('subscriptions')||[]).find(s=>s.id===id);
  if (s) openModal('subscription', s);
}
