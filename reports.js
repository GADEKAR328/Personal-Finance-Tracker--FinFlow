// ===================== REPORTS =====================
let reportMonth = new Date().getMonth();
let reportYear = new Date().getFullYear();

function renderReports() {
  const now = new Date();
  const chips = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
    const mo = d.getMonth(); const yr = d.getFullYear();
    const label = d.toLocaleString('default',{month:'short',year:'numeric'});
    const active = mo===reportMonth && yr===reportYear;
    chips.push(`<div class="month-chip ${active?'active':''}" onclick="setReportMonth(${mo},${yr})">${label}</div>`);
  }
  document.getElementById('reportMonths').innerHTML = chips.join('');

  const txs = DB.get('transactions') || [];
  const mTxs = txs.filter(t => { const d=new Date(t.date); return d.getMonth()===reportMonth && d.getFullYear()===reportYear; });
  const income = mTxs.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
  const expense = mTxs.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
  const savings = income - expense;

  document.getElementById('reportSummary').innerHTML = `
    <div class="report-stat"><div class="report-stat-label">Income</div><div class="report-stat-val" style="color:var(--accent)">${fmt(income)}</div></div>
    <div class="report-stat"><div class="report-stat-label">Expenses</div><div class="report-stat-val" style="color:var(--red)">${fmt(expense)}</div></div>
    <div class="report-stat"><div class="report-stat-label">Savings</div><div class="report-stat-val" style="color:${savings>=0?'var(--accent)':'var(--red)'}">${fmt(savings)}</div></div>
  `;

  const cats = {}; mTxs.filter(t=>t.type==='expense').forEach(t=>{ cats[t.category]=(cats[t.category]||0)+t.amount; });
  const catLabels = Object.keys(cats);
  const isDark = document.documentElement.getAttribute('data-theme')==='dark';
  const textColor = isDark?'#8899bb':'#475569';

  if (charts.report) charts.report.destroy();
  charts.report = new Chart(document.getElementById('reportChart'), {
    type:'bar',
    data: { labels: catLabels, datasets: [{ label:'Spending', data: catLabels.map(c=>cats[c]), backgroundColor:'rgba(96,165,250,0.8)', borderRadius:6 }] },
    options: {
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ display:false } },
      scales:{
        x:{ ticks:{color:textColor}, grid:{display:false}, border:{display:false} },
        y:{ ticks:{color:textColor, callback:v=>'₹'+v.toLocaleString('en-IN')}, grid:{color:isDark?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.05)'}, border:{display:false} }
      }
    }
  });

  document.getElementById('reportTxList').innerHTML = mTxs.sort((a,b)=>new Date(b.date)-new Date(a.date)).map(t=>txCard(t)).join('')
    || '<div class="empty-state"><div class="empty-icon">📭</div><h3>No transactions this month</h3></div>';
}

function setReportMonth(m, y) { reportMonth=m; reportYear=y; renderReports(); }

// ===================== EXPORT =====================
function exportCSV() {
  const txs = DB.get('transactions') || [];
  const rows = [['Date','Type','Name','Category','Amount','Note']];
  txs.sort((a,b)=>new Date(b.date)-new Date(a.date)).forEach(t => rows.push([t.date,t.type,t.name,t.category,t.amount,t.note||'']));
  const csv = rows.map(r => r.map(c=>`"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='finflow_transactions.csv'; a.click();
  URL.revokeObjectURL(url); toast('CSV exported!', 'success');
}

function exportPDF() {
  const stats = getStats();
  const txs = DB.get('transactions') || [];
  const now = new Date(); const m = now.getMonth(); const y = now.getFullYear();
  const mTxs = txs.filter(t => { const d=new Date(t.date); return d.getMonth()===m && d.getFullYear()===y; });
  const win = window.open('', '_blank');
  win.document.write(`<html><head><title>FinFlow Report</title><style>
    body{font-family:sans-serif;max-width:800px;margin:40px auto;color:#111}
    h1{color:#16a34a}table{width:100%;border-collapse:collapse;margin-top:20px}
    th,td{padding:10px;border:1px solid #ddd;text-align:left}th{background:#f0f4f8}
    .inc{color:#16a34a}.exp{color:#dc2626}.stat-row{display:flex;gap:20px;margin:20px 0}
    .stat-box{border:1px solid #ddd;border-radius:8px;padding:16px;flex:1;text-align:center}
    .stat-box h3{margin:0 0 8px;font-size:12px;color:#666;text-transform:uppercase}
    .stat-box p{margin:0;font-size:22px;font-weight:700}
  </style></head><body>
  <h1>💹 FinFlow — Monthly Report</h1>
  <p>${now.toLocaleString('default',{month:'long',year:'numeric'})}</p>
  <div class="stat-row">
    <div class="stat-box"><h3>Income</h3><p class="inc">₹${stats.income.toLocaleString('en-IN')}</p></div>
    <div class="stat-box"><h3>Expenses</h3><p class="exp">₹${stats.expense.toLocaleString('en-IN')}</p></div>
    <div class="stat-box"><h3>Savings</h3><p>₹${stats.savings.toLocaleString('en-IN')}</p></div>
    <div class="stat-box"><h3>Health Score</h3><p>${stats.healthScore}/100</p></div>
  </div>
  <table><thead><tr><th>Date</th><th>Name</th><th>Category</th><th>Type</th><th>Amount</th></tr></thead>
  <tbody>${mTxs.map(t=>`<tr><td>${t.date}</td><td>${t.name}</td><td>${t.category}</td><td>${t.type}</td><td class="${t.type}">₹${t.amount.toLocaleString('en-IN')}</td></tr>`).join('')}</tbody></table>
  <p style="margin-top:20px;color:#999;font-size:12px">Generated by FinFlow on ${new Date().toLocaleDateString()}</p>
  </body></html>`);
  win.document.close(); setTimeout(()=>win.print(), 300);
  toast('PDF report opened!', 'success');
}
