// ===================== MODALS =====================
function openModal(type, data=null) {
  const overlay = document.getElementById('modalOverlay');
  document.getElementById('modalContent').innerHTML = getModalHTML(type, data);
  overlay.classList.add('open');
}

function closeModal() { document.getElementById('modalOverlay').classList.remove('open'); }

function checkModalClose(e) { if (e.target === document.getElementById('modalOverlay')) closeModal(); }

function getModalHTML(type, data) {
  switch(type) {
    case 'transaction': return txModalHTML(data);
    case 'budget': return budgetModalHTML(data);
    case 'goal': return goalModalHTML(data);
    case 'investment': return investmentModalHTML(data);
    case 'debt': return debtModalHTML(data);
    case 'subscription': return subModalHTML(data);
    default: return '';
  }
}

// --- Transaction Modal ---
function txModalHTML(d) {
  const isEdit = !!d;
  return `<div class="modal-header">
    <div class="modal-title">${isEdit?'Edit':'Add'} Transaction</div>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <div class="type-toggle" style="margin-bottom:20px">
    <button class="type-btn ${(!d||d.type==='income')?'active-income':''}" id="btnIncome" onclick="setTxType('income')">↑ Income</button>
    <button class="type-btn ${(d&&d.type==='expense')?'active-expense':''}" id="btnExpense" onclick="setTxType('expense')">↓ Expense</button>
  </div>
  <input type="hidden" id="txTypeHidden" value="${d?.type||'income'}">
  <input type="hidden" id="txEditId" value="${d?.id||''}">
  <div class="form-grid">
    <div class="form-group full"><label class="form-label">Description</label><input class="form-input" id="txName" placeholder="e.g. Salary, Grocery" value="${d?.name||''}"></div>
    <div class="form-group"><label class="form-label">Amount (₹)</label><input class="form-input" id="txAmount" type="number" placeholder="0" value="${d?.amount||''}"></div>
    <div class="form-group"><label class="form-label">Date</label><input class="form-input" id="txDate" type="date" value="${d?.date||new Date().toISOString().split('T')[0]}"></div>
    <div class="form-group"><label class="form-label">Category</label>
      <select class="form-input" id="txCat">
        ${CATS.map(c=>`<option value="${c}" ${d?.category===c?'selected':''}>${c}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label class="form-label">Icon (emoji)</label><input class="form-input" id="txIcon" placeholder="💳" maxlength="2" value="${d?.icon||''}"></div>
    <div class="form-group full"><label class="form-label">Note (optional)</label><input class="form-input" id="txNote" placeholder="Add a note..." value="${d?.note||''}"></div>
  </div>
  <div class="form-actions">
    <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    <button class="btn-primary" onclick="saveTx()">Save Transaction</button>
  </div>`;
}

function setTxType(type) {
  document.getElementById('txTypeHidden').value = type;
  document.getElementById('btnIncome').className = 'type-btn' + (type==='income'?' active-income':'');
  document.getElementById('btnExpense').className = 'type-btn' + (type==='expense'?' active-expense':'');
}

function saveTx() {
  const name = document.getElementById('txName').value.trim();
  const amount = parseFloat(document.getElementById('txAmount').value);
  const date = document.getElementById('txDate').value;
  const category = document.getElementById('txCat').value;
  const type = document.getElementById('txTypeHidden').value;
  const icon = document.getElementById('txIcon').value || CAT_ICONS[category] || '💳';
  const note = document.getElementById('txNote').value;
  const editId = document.getElementById('txEditId').value;
  if (!name || isNaN(amount) || amount <= 0 || !date) { toast('Please fill all required fields', 'error'); return; }
  let txs = DB.get('transactions') || [];
  if (editId) {
    txs = txs.map(t => t.id===editId ? {...t,name,amount,date,category,type,icon,note} : t);
    toast('Transaction updated!', 'success');
  } else {
    txs.push({ id:uid(), type, name, amount, category, date, icon, note });
    toast('Transaction added!', 'success');
  }
  DB.set('transactions', txs);
  closeModal(); renderPage(currentPage);
}

// --- Budget Modal ---
function budgetModalHTML(d) {
  const colors = ['green','blue','amber','red','purple','cyan'];
  return `<div class="modal-header">
    <div class="modal-title">${d?'Edit':'Add'} Budget</div>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <input type="hidden" id="budgetEditId" value="${d?.id||''}">
  <div class="form-grid">
    <div class="form-group"><label class="form-label">Category</label>
      <select class="form-input" id="budgetCat">
        ${['Housing','Food','Transport','Entertainment','Health','Shopping','Utilities','Education','Personal Care','Travel','Insurance','Other'].map(c=>`<option value="${c}" ${d?.category===c?'selected':''}>${c}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label class="form-label">Icon (emoji)</label><input class="form-input" id="budgetIcon" placeholder="🏠" maxlength="2" value="${d?.icon||''}"></div>
    <div class="form-group"><label class="form-label">Monthly Budget (₹)</label><input class="form-input" id="budgetAmt" type="number" placeholder="0" value="${d?.allocated||''}"></div>
    <div class="form-group"><label class="form-label">Color</label>
      <select class="form-input" id="budgetColor">
        ${colors.map(c=>`<option value="${c}" ${d?.color===c?'selected':''}>${c.charAt(0).toUpperCase()+c.slice(1)}</option>`).join('')}
      </select>
    </div>
  </div>
  <div class="form-actions">
    <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    <button class="btn-primary" onclick="saveBudget()">Save Budget</button>
  </div>`;
}

function saveBudget() {
  const category = document.getElementById('budgetCat').value;
  const icon = document.getElementById('budgetIcon').value || '📋';
  const allocated = parseFloat(document.getElementById('budgetAmt').value);
  const color = document.getElementById('budgetColor').value;
  const editId = document.getElementById('budgetEditId').value;
  if (!allocated || isNaN(allocated)) { toast('Please enter a budget amount', 'error'); return; }
  let budgets = DB.get('budgets') || [];
  if (editId) { budgets = budgets.map(b => b.id===editId ? {...b,category,icon,allocated,color} : b); toast('Budget updated!','success'); }
  else { budgets.push({ id:uid(), category, icon, allocated, color }); toast('Budget added!','success'); }
  DB.set('budgets', budgets); closeModal(); renderBudget();
}

// --- Goal Modal ---
function goalModalHTML(d) {
  return `<div class="modal-header">
    <div class="modal-title">${d?'Edit':'Add'} Savings Goal</div>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <input type="hidden" id="goalEditId" value="${d?.id||''}">
  <div class="form-grid">
    <div class="form-group full"><label class="form-label">Goal Name</label><input class="form-input" id="goalName" placeholder="e.g. New Car, Emergency Fund" value="${d?.name||''}"></div>
    <div class="form-group"><label class="form-label">Icon (emoji)</label><input class="form-input" id="goalIcon" placeholder="🎯" maxlength="2" value="${d?.icon||''}"></div>
    <div class="form-group"><label class="form-label">Color Theme</label>
      <select class="form-input" id="goalColor">
        ${['green','blue','cyan','purple','amber','red'].map(c=>`<option value="${c}" ${d?.color===c?'selected':''}>${c.charAt(0).toUpperCase()+c.slice(1)}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label class="form-label">Target Amount (₹)</label><input class="form-input" id="goalTarget" type="number" placeholder="0" value="${d?.target||''}"></div>
    <div class="form-group"><label class="form-label">Amount Saved (₹)</label><input class="form-input" id="goalSaved" type="number" placeholder="0" value="${d?.saved||0}"></div>
    <div class="form-group full"><label class="form-label">Target Date</label><input class="form-input" id="goalDeadline" type="date" value="${d?.deadline||''}"></div>
  </div>
  <div class="form-actions">
    <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    <button class="btn-primary" onclick="saveGoal()">Save Goal</button>
  </div>`;
}

function saveGoal() {
  const name = document.getElementById('goalName').value.trim();
  const icon = document.getElementById('goalIcon').value || '🎯';
  const color = document.getElementById('goalColor').value;
  const target = parseFloat(document.getElementById('goalTarget').value);
  const saved = parseFloat(document.getElementById('goalSaved').value) || 0;
  const deadline = document.getElementById('goalDeadline').value;
  const editId = document.getElementById('goalEditId').value;
  if (!name || isNaN(target) || !deadline) { toast('Please fill all fields', 'error'); return; }
  let goals = DB.get('goals') || [];
  if (editId) { goals = goals.map(g => g.id===editId ? {...g,name,icon,color,target,saved,deadline} : g); toast('Goal updated!','success'); }
  else { goals.push({ id:uid(), name, icon, color, target, saved, deadline, status:'on-track' }); toast('Goal added!','success'); }
  DB.set('goals', goals); closeModal(); renderSavings();
}

// --- Investment Modal ---
function investmentModalHTML(d) {
  return `<div class="modal-header">
    <div class="modal-title">${d?'Edit':'Add'} Investment</div>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <input type="hidden" id="invEditId" value="${d?.id||''}">
  <div class="form-grid">
    <div class="form-group full"><label class="form-label">Name</label><input class="form-input" id="invName" placeholder="e.g. Infosys, HDFC Fund" value="${d?.name||''}"></div>
    <div class="form-group"><label class="form-label">Type</label>
      <select class="form-input" id="invType">
        ${['stock','mf','etf','fd','crypto'].map(t=>`<option value="${t}" ${d?.type===t?'selected':''}>${{stock:'Stock',mf:'Mutual Fund',etf:'ETF',fd:'Fixed Deposit',crypto:'Crypto'}[t]}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label class="form-label">Icon (emoji)</label><input class="form-input" id="invIcon" placeholder="💹" maxlength="2" value="${d?.icon||''}"></div>
    <div class="form-group"><label class="form-label">Units / Quantity</label><input class="form-input" id="invUnits" type="number" placeholder="0" value="${d?.units||''}"></div>
    <div class="form-group"><label class="form-label">Buy Price (₹)</label><input class="form-input" id="invBuy" type="number" placeholder="0" value="${d?.buyPrice||''}"></div>
    <div class="form-group"><label class="form-label">Current Price (₹)</label><input class="form-input" id="invCurrent" type="number" placeholder="0" value="${d?.currentPrice||''}"></div>
  </div>
  <div class="form-actions">
    <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    <button class="btn-primary" onclick="saveInv()">Save Investment</button>
  </div>`;
}

function saveInv() {
  const name = document.getElementById('invName').value.trim();
  const type = document.getElementById('invType').value;
  const icon = document.getElementById('invIcon').value || '💹';
  const units = parseFloat(document.getElementById('invUnits').value);
  const buyPrice = parseFloat(document.getElementById('invBuy').value);
  const currentPrice = parseFloat(document.getElementById('invCurrent').value);
  const editId = document.getElementById('invEditId').value;
  if (!name || isNaN(units) || isNaN(buyPrice) || isNaN(currentPrice)) { toast('Please fill all fields', 'error'); return; }
  let invs = DB.get('investments') || [];
  if (editId) { invs = invs.map(i => i.id===editId ? {...i,name,type,icon,units,buyPrice,currentPrice} : i); toast('Investment updated!','success'); }
  else { invs.push({ id:uid(), name, type, icon, units, buyPrice, currentPrice }); toast('Investment added!','success'); }
  DB.set('investments', invs); closeModal(); renderInvestments();
}

// --- Debt Modal ---
function debtModalHTML(d) {
  return `<div class="modal-header">
    <div class="modal-title">${d?'Edit':'Add'} Debt / EMI</div>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <input type="hidden" id="debtEditId" value="${d?.id||''}">
  <div class="form-grid">
    <div class="form-group full"><label class="form-label">Loan Name</label><input class="form-input" id="debtName" placeholder="e.g. Home Loan" value="${d?.name||''}"></div>
    <div class="form-group"><label class="form-label">Type</label>
      <select class="form-input" id="debtType">
        ${['home-loan','car-loan','personal-loan','education-loan','credit-card','other'].map(t=>`<option value="${t}" ${d?.type===t?'selected':''}>${{'home-loan':'Home Loan','car-loan':'Car Loan','personal-loan':'Personal Loan','education-loan':'Education Loan','credit-card':'Credit Card','other':'Other'}[t]}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label class="form-label">Icon (emoji)</label><input class="form-input" id="debtIcon" placeholder="🏠" maxlength="2" value="${d?.icon||''}"></div>
    <div class="form-group"><label class="form-label">Principal Amount (₹)</label><input class="form-input" id="debtPrincipal" type="number" value="${d?.principal||''}"></div>
    <div class="form-group"><label class="form-label">Outstanding (₹)</label><input class="form-input" id="debtOutstanding" type="number" value="${d?.outstanding||''}"></div>
    <div class="form-group"><label class="form-label">Monthly EMI (₹)</label><input class="form-input" id="debtEmi" type="number" value="${d?.emi||''}"></div>
    <div class="form-group"><label class="form-label">Interest Rate (%)</label><input class="form-input" id="debtRate" type="number" step="0.1" value="${d?.rate||''}"></div>
  </div>
  <div class="form-actions">
    <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    <button class="btn-primary" onclick="saveDebt()">Save</button>
  </div>`;
}

function saveDebt() {
  const name = document.getElementById('debtName').value.trim();
  const type = document.getElementById('debtType').value;
  const icon = document.getElementById('debtIcon').value || '💳';
  const principal = parseFloat(document.getElementById('debtPrincipal').value);
  const outstanding = parseFloat(document.getElementById('debtOutstanding').value);
  const emi = parseFloat(document.getElementById('debtEmi').value);
  const rate = parseFloat(document.getElementById('debtRate').value);
  const editId = document.getElementById('debtEditId').value;
  if (!name || isNaN(principal) || isNaN(outstanding) || isNaN(emi)) { toast('Please fill all required fields', 'error'); return; }
  let debts = DB.get('debts') || [];
  if (editId) { debts = debts.map(d => d.id===editId ? {...d,name,type,icon,principal,outstanding,emi,rate} : d); toast('Debt updated!','success'); }
  else { debts.push({ id:uid(), name, type, icon, principal, outstanding, emi, rate }); toast('Debt added!','success'); }
  DB.set('debts', debts); closeModal(); renderDebt();
}

// --- Subscription Modal ---
function subModalHTML(d) {
  return `<div class="modal-header">
    <div class="modal-title">${d?'Edit':'Add'} Subscription</div>
    <button class="modal-close" onclick="closeModal()">✕</button>
  </div>
  <input type="hidden" id="subEditId" value="${d?.id||''}">
  <div class="form-grid">
    <div class="form-group full"><label class="form-label">Service Name</label><input class="form-input" id="subName" placeholder="e.g. Netflix, Spotify" value="${d?.name||''}"></div>
    <div class="form-group"><label class="form-label">Icon (emoji)</label><input class="form-input" id="subIcon" placeholder="🔄" maxlength="2" value="${d?.icon||''}"></div>
    <div class="form-group"><label class="form-label">Color Theme</label>
      <select class="form-input" id="subColor">
        ${['red','green','blue','cyan','amber','purple'].map(c=>`<option value="${c}" ${d?.color===c?'selected':''}>${c.charAt(0).toUpperCase()+c.slice(1)}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label class="form-label">Price (₹)</label><input class="form-input" id="subPrice" type="number" value="${d?.price||''}"></div>
    <div class="form-group"><label class="form-label">Billing Cycle</label>
      <select class="form-input" id="subCycle">
        <option value="monthly" ${d?.cycle==='monthly'?'selected':''}>Monthly</option>
        <option value="yearly" ${d?.cycle==='yearly'?'selected':''}>Yearly</option>
      </select>
    </div>
    <div class="form-group full"><label class="form-label">Next Renewal Date</label><input class="form-input" id="subRenewal" type="date" value="${d?.renewal||''}"></div>
  </div>
  <div class="form-actions">
    <button class="btn-secondary" onclick="closeModal()">Cancel</button>
    <button class="btn-primary" onclick="saveSub()">Save</button>
  </div>`;
}

function saveSub() {
  const name = document.getElementById('subName').value.trim();
  const icon = document.getElementById('subIcon').value || '🔄';
  const color = document.getElementById('subColor').value;
  const price = parseFloat(document.getElementById('subPrice').value);
  const cycle = document.getElementById('subCycle').value;
  const renewal = document.getElementById('subRenewal').value;
  const editId = document.getElementById('subEditId').value;
  if (!name || isNaN(price) || !renewal) { toast('Please fill all required fields', 'error'); return; }
  let subs = DB.get('subscriptions') || [];
  if (editId) { subs = subs.map(s => s.id===editId ? {...s,name,icon,color,price,cycle,renewal} : s); toast('Subscription updated!','success'); }
  else { subs.push({ id:uid(), name, icon, color, price, cycle, renewal }); toast('Subscription added!','success'); }
  DB.set('subscriptions', subs); closeModal(); renderSubscriptions();
}
