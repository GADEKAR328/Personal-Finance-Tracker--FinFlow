// ===================== SAVINGS GOALS =====================
function renderSavings() {
  const goals = DB.get('goals') || [];
  if (!goals.length) {
    document.getElementById('goalsGrid').innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🏦</div><h3>No savings goals</h3><p>Set a goal to track your progress</p><button class="btn-outline" onclick="openModal('goal')">Add Goal</button></div>`;
    return;
  }
  const colors = { green:'var(--accent)', blue:'var(--blue)', cyan:'var(--cyan)', purple:'var(--purple)', amber:'var(--amber)', red:'var(--red)' };
  document.getElementById('goalsGrid').innerHTML = goals.map(g => {
    const pct = Math.min((g.saved/g.target)*100,100);
    const c = colors[g.color] || 'var(--accent)';
    const remaining = g.target - g.saved;
    const daysLeft = Math.ceil((new Date(g.deadline)-new Date())/86400000);
    const statusClass = g.saved >= g.target ? 'badge-completed' : daysLeft < 0 ? 'badge-behind' : 'badge-on-track';
    const statusLabel = g.saved >= g.target ? '✅ Complete' : daysLeft < 0 ? '⚠ Overdue' : '✓ On Track';
    return `<div class="goal-card" style="border-color:${pct>=100?c:'var(--border)'}">
      <div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:${c};border-radius:0 0 var(--radius) var(--radius);width:${pct}%;transition:width 0.6s ease"></div>
      <div class="goal-header">
        <div class="goal-icon-wrap" style="background:${c}22">${g.icon}</div>
        <span class="goal-badge ${statusClass}">${statusLabel}</span>
      </div>
      <div class="goal-name">${g.name}</div>
      <div class="goal-target">Target: ${fmt(g.target)} · Saved: ${fmt(g.saved)}</div>
      <div class="goal-progress-wrap">
        <div class="goal-pct-text">
          <span style="color:var(--text-muted)">${fmt(remaining)} remaining</span>
          <span class="pct">${pct.toFixed(1)}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${c}"></div></div>
      </div>
      <div class="goal-deadline">📅 Target: ${formatDate(g.deadline)} · ${daysLeft > 0 ? daysLeft+' days left' : daysLeft===0 ? 'Today!' : Math.abs(daysLeft)+' days overdue'}</div>
      <div class="goal-actions">
        <button class="btn-sm" onclick="addToGoal('${g.id}')">＋ Add Funds</button>
        <button class="btn-sm" onclick="editGoal('${g.id}')">Edit</button>
        <button class="btn-sm danger" onclick="deleteGoal('${g.id}')">Delete</button>
      </div>
    </div>`;
  }).join('');
}

function deleteGoal(id) {
  if (!confirm('Delete this goal?')) return;
  DB.set('goals', (DB.get('goals')||[]).filter(g=>g.id!==id));
  renderSavings(); toast('Goal deleted', 'success');
}

function editGoal(id) {
  const g = (DB.get('goals')||[]).find(g=>g.id===id);
  if (g) openModal('goal', g);
}

function addToGoal(id) {
  const amount = parseFloat(prompt('How much to add (₹)?'));
  if (!isNaN(amount) && amount > 0) {
    const goals = DB.get('goals')||[];
    const idx = goals.findIndex(g=>g.id===id);
    if (idx >= 0) {
      goals[idx].saved = Math.min(goals[idx].saved + amount, goals[idx].target);
      DB.set('goals', goals); renderSavings(); toast('Funds added!', 'success');
    }
  }
}
