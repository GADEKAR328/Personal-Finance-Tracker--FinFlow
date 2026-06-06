// ===================== INVESTMENTS =====================
function renderInvestments() {
  const invs = DB.get('investments') || [];
  const totalValue = invs.reduce((s,i)=>s+i.units*i.currentPrice,0);
  const totalCost = invs.reduce((s,i)=>s+i.units*i.buyPrice,0);
  const totalPnL = totalValue - totalCost;
  const pnlPct = totalCost > 0 ? (totalPnL/totalCost)*100 : 0;

  document.getElementById('invStats').innerHTML = `
    <div class="stat-card green"><div class="stat-icon">💹</div><div class="stat-label">Portfolio Value</div><div class="stat-val">${fmt(totalValue)}</div><div class="stat-change">${invs.length} holdings</div></div>
    <div class="stat-card blue"><div class="stat-icon">💰</div><div class="stat-label">Total Invested</div><div class="stat-val">${fmt(totalCost)}</div></div>
    <div class="stat-card ${totalPnL>=0?'green':'red'}"><div class="stat-icon">${totalPnL>=0?'📈':'📉'}</div><div class="stat-label">Total P&L</div><div class="stat-val" style="color:${totalPnL>=0?'var(--accent)':'var(--red)'}">${totalPnL>=0?'+':''}${fmt(totalPnL)}</div><div class="stat-change">${pnlPct.toFixed(2)}%</div></div>
  `;

  const typeMap = { stock:'chip-stock', mf:'chip-mf', etf:'chip-etf', fd:'chip-fd', crypto:'chip-crypto' };
  const typeLabel = { stock:'Stock', mf:'Mutual Fund', etf:'ETF', fd:'Fixed Deposit', crypto:'Crypto' };

  document.getElementById('invBody').innerHTML = invs.length
    ? invs.map(i => {
        const value = i.units * i.currentPrice;
        const cost = i.units * i.buyPrice;
        const pnl = value - cost; const pct = ((pnl/cost)*100).toFixed(2);
        return `<tr>
          <td><b>${i.icon} ${i.name}</b></td>
          <td><span class="inv-type-chip ${typeMap[i.type]||'chip-stock'}">${typeLabel[i.type]||i.type}</span></td>
          <td style="font-family:var(--font-mono)">${i.units}</td>
          <td style="font-family:var(--font-mono)">${fmt(i.buyPrice)}</td>
          <td style="font-family:var(--font-mono)">${fmt(i.currentPrice)}</td>
          <td style="font-family:var(--font-mono);font-weight:700">${fmt(value)}</td>
          <td class="${pnl>=0?'pnl-positive':'pnl-negative'}">${pnl>=0?'+':''}${fmt(pnl)} (${pct}%)</td>
          <td><div style="display:flex;gap:6px">
            <button class="tx-act-btn edit" onclick="editInv('${i.id}')">✏️</button>
            <button class="tx-act-btn del" onclick="deleteInv('${i.id}')">🗑</button>
          </div></td>
        </tr>`;
      }).join('')
    : '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:40px">No investments added yet</td></tr>';
}

function deleteInv(id) {
  if (!confirm('Delete this investment?')) return;
  DB.set('investments', (DB.get('investments')||[]).filter(i=>i.id!==id));
  renderInvestments(); toast('Investment removed', 'success');
}

function editInv(id) {
  const i = (DB.get('investments')||[]).find(i=>i.id===id);
  if (i) openModal('investment', i);
}
