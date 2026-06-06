// ===================== COMPUTED =====================
function getStats() {
  const txs = DB.get('transactions') || [];
  const now = new Date(); const m = now.getMonth(); const y = now.getFullYear();
  const thisMonth = txs.filter(t => { const d = new Date(t.date); return d.getMonth()===m && d.getFullYear()===y; });
  const income = thisMonth.filter(t => t.type==='income').reduce((s,t) => s+t.amount, 0);
  const expense = thisMonth.filter(t => t.type==='expense').reduce((s,t) => s+t.amount, 0);
  const savings = income - expense;
  const invs = DB.get('investments') || [];
  const invValue = invs.reduce((s,i) => s + i.units * i.currentPrice, 0);
  const debts = DB.get('debts') || [];
  const debtTotal = debts.reduce((s,d) => s + d.outstanding, 0);
  const netWorth = invValue - debtTotal + savings * 3;
  const savingsRate = income > 0 ? (savings/income)*100 : 0;
  let healthScore = 0;
  if (savingsRate >= 20) healthScore += 30;
  else if (savingsRate >= 10) healthScore += 15;
  if (debtTotal < income * 12) healthScore += 20;
  if (invValue > 0) healthScore += 20;
  if (expense < income) healthScore += 20;
  if (txs.length > 5) healthScore += 10;
  return { income, expense, savings, netWorth, invValue, debtTotal, savingsRate, healthScore };
}

function getMonthlyData() {
  const txs = DB.get('transactions') || [];
  const now = new Date();
  const months = []; const labels = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(d.toLocaleString('default', { month: 'short' }));
    const m = d.getMonth(); const y = d.getFullYear();
    const mTxs = txs.filter(t => { const td = new Date(t.date); return td.getMonth()===m && td.getFullYear()===y; });
    const inc = mTxs.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
    const exp = mTxs.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
    months.push({ income: inc, expense: exp, savings: inc-exp });
  }
  return { labels, months };
}

function getCategorySpend() {
  const txs = DB.get('transactions') || [];
  const now = new Date(); const m = now.getMonth(); const y = now.getFullYear();
  const thisMonth = txs.filter(t => t.type==='expense' && (() => { const d=new Date(t.date); return d.getMonth()===m && d.getFullYear()===y; })());
  const cats = {};
  thisMonth.forEach(t => { cats[t.category] = (cats[t.category]||0) + t.amount; });
  return cats;
}

// ===================== DASHBOARD =====================
let charts = {};

function renderDashboard() {
  const stats = getStats();
  const grade = stats.healthScore >= 80 ? 'Excellent' : stats.healthScore >= 60 ? 'Good' : stats.healthScore >= 40 ? 'Fair' : 'Poor';
  const gradeColor = stats.healthScore >= 80 ? 'var(--accent)' : stats.healthScore >= 60 ? 'var(--blue)' : stats.healthScore >= 40 ? 'var(--amber)' : 'var(--red)';

  document.getElementById('statGrid').innerHTML = `
    <div class="stat-card green">
      <div class="stat-icon">💰</div>
      <div class="stat-label">Total Income</div>
      <div class="stat-val">${fmt(stats.income)}</div>
      <div class="stat-change">This month</div>
    </div>
    <div class="stat-card red">
      <div class="stat-icon">💸</div>
      <div class="stat-label">Total Expenses</div>
      <div class="stat-val">${fmt(stats.expense)}</div>
      <div class="stat-change">This month</div>
    </div>
    <div class="stat-card blue">
      <div class="stat-icon">🏦</div>
      <div class="stat-label">Net Savings</div>
      <div class="stat-val" style="color:${stats.savings>=0?'var(--accent)':'var(--red)'}">${fmt(stats.savings)}</div>
      <div class="stat-change">Rate: ${stats.savingsRate.toFixed(1)}%</div>
    </div>
    <div class="stat-card purple">
      <div class="stat-icon">📈</div>
      <div class="stat-label">Net Worth</div>
      <div class="stat-val">${fmt(stats.netWorth)}</div>
      <div class="stat-change">Portfolio: ${fmt(stats.invValue)}</div>
    </div>
    <div class="stat-card amber">
      <div class="stat-icon">💳</div>
      <div class="stat-label">Total Debt</div>
      <div class="stat-val">${fmt(stats.debtTotal)}</div>
      <div class="stat-change">Outstanding</div>
    </div>
    <div class="stat-card cyan">
      <div class="stat-icon">🎯</div>
      <div class="stat-label">Health Score</div>
      <div class="stat-val" style="color:${gradeColor}">${stats.healthScore}/100</div>
      <div class="stat-change">${grade}</div>
    </div>
  `;

  const { labels, months } = getMonthlyData();
  const catSpend = getCategorySpend();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  const textColor = isDark ? '#8899bb' : '#475569';

  const chartDefaults = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: textColor, font: { family: 'DM Sans', size: 12 }, boxWidth: 12 } } },
    scales: {
      x: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor, display: false }, border: { display: false } },
      y: { ticks: { color: textColor, font: { size: 11 }, callback: v => '₹'+v.toLocaleString('en-IN') }, grid: { color: gridColor }, border: { display: false } }
    }
  };

  if (charts.incomeExpense) charts.incomeExpense.destroy();
  charts.incomeExpense = new Chart(document.getElementById('incomeExpenseChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Income', data: months.map(m=>m.income), backgroundColor: 'rgba(99,197,152,0.8)', borderRadius: 6 },
        { label: 'Expense', data: months.map(m=>m.expense), backgroundColor: 'rgba(248,113,113,0.8)', borderRadius: 6 }
      ]
    },
    options: { ...chartDefaults, barPercentage: 0.6, categoryPercentage: 0.7 }
  });

  const catColors = ['#63c598','#60a5fa','#fbbf24','#f87171','#a78bfa','#22d3ee','#fb923c','#34d399'];
  const catLabels = Object.keys(catSpend);
  if (charts.category) charts.category.destroy();
  charts.category = new Chart(document.getElementById('categoryChart'), {
    type: 'doughnut',
    data: {
      labels: catLabels,
      datasets: [{ data: catLabels.map(c=>catSpend[c]), backgroundColor: catColors, borderWidth: 0, hoverOffset: 8 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: textColor, font: { family: 'DM Sans', size: 11 }, boxWidth: 10, padding: 12 } } },
      cutout: '60%'
    }
  });

  if (charts.savings) charts.savings.destroy();
  charts.savings = new Chart(document.getElementById('savingsChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Savings', data: months.map(m=>Math.max(0,m.savings)),
        borderColor: '#63c598', backgroundColor: 'rgba(99,197,152,0.15)',
        fill: true, tension: 0.4, pointBackgroundColor: '#63c598', pointRadius: 4
      }]
    },
    options: chartDefaults
  });

  const netWorthData = months.map((m,i) => months.slice(0,i+1).reduce((s,x)=>s+x.savings,0) + (DB.get('investments')||[]).reduce((s,inv)=>s+inv.units*inv.currentPrice,0)/6*(i+1));
  if (charts.netWorth) charts.netWorth.destroy();
  charts.netWorth = new Chart(document.getElementById('netWorthChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Net Worth', data: netWorthData,
        borderColor: '#60a5fa', backgroundColor: 'rgba(96,165,250,0.15)',
        fill: true, tension: 0.4, pointBackgroundColor: '#60a5fa', pointRadius: 4
      }]
    },
    options: chartDefaults
  });

  const txs = (DB.get('transactions') || []).sort((a,b) => new Date(b.date)-new Date(a.date)).slice(0,8);
  document.getElementById('recentTransactions').innerHTML = txs.length
    ? txs.map(t => txCard(t)).join('')
    : '<div class="empty-state"><div class="empty-icon">📭</div><h3>No transactions yet</h3><p>Add your first transaction to get started</p></div>';
}
