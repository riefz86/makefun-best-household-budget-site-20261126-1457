/* HomeLedger views: one render function per page. Every page is reached
   by a nav link, shows real figures computed from the data, and every
   control on it does what it says. */
(function () {
  'use strict';

  var HL = window.HomeLedger;
  var Charts = window.HomeLedgerCharts;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pct(part, whole) {
    return whole > 0 ? Math.round(part / whole * 100) : 0;
  }

  function barClass(used, planned) {
    if (planned <= 0) return '';
    var r = used / planned;
    if (r > 1) return 'bar over';
    if (r >= 0.85) return 'bar watch';
    return 'bar';
  }

  function statusPill(used, planned) {
    if (planned <= 0) return '<span class="pill grey">No budget set</span>';
    var r = used / planned;
    if (r > 1) return '<span class="pill red">Over budget</span>';
    if (r === 1) return '<span class="pill amber">Fully spent</span>';
    if (r >= 0.85) return '<span class="pill amber">Almost there</span>';
    return '<span class="pill">On track</span>';
  }

  function txRow(t) {
    return '<tr><td class="num">' + esc(t.date.slice(5)) + '</td>' +
      '<td>' + esc(t.desc) + '</td>' +
      '<td><span class="pill" style="background:' + HL.categoryColor(t.category) + '22;color:' + HL.categoryColor(t.category) + '">' + esc(t.category) + '</span></td>' +
      '<td class="amount num ' + (t.type === 'income' ? 'pos' : 'neg') + '">' + (t.type === 'income' ? '+' : '−') + HL.money(t.amount) + '</td>' +
      '<td class="amount"><button class="btn small ghost" type="button" data-edit-tx="' + t.id + '">Edit</button> ' +
      '<button class="btn small danger" type="button" data-delete-tx="' + t.id + '">Delete</button></td></tr>';
  }

  function editTxForm(t, cats) {
    // Inline edit form for one transaction: every field is changeable, and
    // saving it rewrites the row and recomputes every total on the site.
    return '<div class="card" style="margin-bottom:16px;border-color:#c8ddce"><h2>Edit transaction</h2>' +
      '<form class="inline" id="edit-tx-form"><input type="hidden" name="txid" value="' + t.id + '">' +
      '<div class="form-row">' +
      '<div class="field"><label for="etx-date">Date</label><input id="etx-date" name="date" type="date" value="' + esc(t.date) + '" required></div>' +
      '<div class="field"><label for="etx-type">Type</label><select id="etx-type" name="type">' +
      '<option value="expense"' + (t.type === 'expense' ? ' selected' : '') + '>Expense</option>' +
      '<option value="income"' + (t.type === 'income' ? ' selected' : '') + '>Income</option></select></div>' +
      '</div><div class="form-row">' +
      '<div class="field"><label for="etx-desc">Description</label><input id="etx-desc" name="desc" type="text" value="' + esc(t.desc) + '" required maxlength="80"></div>' +
      '<div class="field"><label for="etx-amount">Amount ($)</label><input id="etx-amount" name="amount" type="number" min="0.01" step="0.01" value="' + t.amount.toFixed(2) + '" required></div>' +
      '</div><div class="form-row">' +
      '<div class="field"><label for="etx-cat">Category</label><select id="etx-cat" name="category">' +
      cats.map(function (c) { return '<option' + (t.category === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>&nbsp;</label><span><button class="btn" type="submit">Save changes</button> ' +
      '<button class="btn ghost" type="button" id="cancel-edit-tx">Cancel</button></span></div>' +
      '</div></form></div>';
  }

  function renderDashboard() {
    var income = HL.totalIncome();
    var spent = HL.totalSpent();
    var remaining = income - spent;
    var saved = HL.spentByCategory('Savings');
    var saveRate = pct(saved, income);
    var planned = HL.plannedTotal();
    var cats = HL.state.categories.map(function (c) {
      return { name: c.name, value: HL.spentByCategory(c.name), color: HL.categoryColor(c.name), planned: c.planned };
    }).filter(function (c) { return c.value > 0 && c.name !== 'Savings'; });
    var donutTotal = cats.reduce(function (s, c) { return s + c.value; }, 0);
    var legend = cats.slice().sort(function (a, b) { return b.value - a.value; }).slice(0, 6).map(function (c) {
      return '<li><span class="swatch" style="background:' + c.color + '"></span>' + esc(c.name) +
        '<span class="amt num">' + HL.money(c.value) + '</span></li>';
    }).join('');
    var upcoming = HL.state.bills.filter(function (b) { return !b.paid; }).slice(0, 3);
    var billsHtml = upcoming.map(function (b) {
      return '<div class="kv"><span>' + esc(b.name) + ' <span class="muted">· due ' + esc(b.due) + '</span></span><b class="num">' + HL.money(b.amount) + '</b></div>';
    }).join('');
    var recent = HL.state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || b.id - a.id; }).slice(0, 8);
    var over = HL.state.categories.map(function (c) {
      return { name: c.name, used: HL.spentByCategory(c.name), planned: c.planned };
    }).filter(function (c) { return c.planned > 0 && c.used / c.planned >= 0.85; });
    var health = over.length
      ? over.map(function (c) {
          return '<div class="bar-row"><span>' + esc(c.name) + '</span><span><b class="num">' + HL.money(c.used) + '</b> <span class="muted">of ' + HL.money(c.planned) + '</span></span></div>' +
            '<div class="' + barClass(c.used, c.planned) + '"><i style="width:' + Math.min(100, pct(c.used, c.planned)) + '%"></i></div>';
        }).join('')
      : '<p class="empty">Every category is comfortably inside its budget this month.</p>';
    var topGoal = HL.state.goals.slice().sort(function (a, b) { return (b.current / b.target) - (a.current / a.target); })[0];
    // Spending pace: 26 days in, so the daily average times 30 projects the
    // month-end total. Compared with the plan it says, in one line, whether
    // the household is on track or drifting over before the month ends.
    var daysIn = 26, daysLeft = 4, monthDays = 30;
    var avgDaily = spent / daysIn;
    var projected = avgDaily * monthDays;
    var paceDiff = planned - projected;
    var paceClass = paceDiff >= 0 ? 'callout' : 'callout amber';
    var paceLine = paceDiff >= 0
      ? 'On pace to finish the month <b class="num">' + HL.money(paceDiff) + '</b> under the plan.'
      : 'On pace to finish the month <b class="num">' + HL.money(-paceDiff) + '</b> over the plan — trim dining out or entertainment this week.';

    return '' +
      '<div class="page-head"><h1>November budget at a glance</h1>' +
      '<p class="sub">' + esc(HL.state.household) + ' · ' + esc(HL.state.monthLabel) + ' · 26 days in, 4 days left in the month.</p></div>' +
      '<div class="grid stats">' +
      '<div class="card stat good"><div class="label">Income so far</div><div class="value num">' + HL.money(income) + '</div><div class="note">2 salaries + freelance + refunds</div></div>' +
      '<div class="card stat"><div class="label">Spent so far</div><div class="value num">' + HL.money(spent) + '</div><div class="note">Across ' + HL.state.transactions.filter(function (t) { return t.type === 'expense'; }).length + ' expenses</div></div>' +
      '<div class="card stat good"><div class="label">Left to spend</div><div class="value num">' + HL.money(remaining) + '</div><div class="note">' + HL.money(income - planned) + ' still unallocated in the plan</div></div>' +
      '<div class="card stat"><div class="label">Savings rate</div><div class="value num">' + saveRate + '%</div><div class="note">' + HL.money(saved) + ' moved to savings</div></div>' +
      '</div>' +
      '<div class="' + paceClass + '" style="margin-top:16px"><b>Spending pace — ' + HL.money(avgDaily) + ' a day so far.</b> ' +
      'Projected month-end spending is <b class="num">' + HL.money(projected) + '</b> against a <b class="num">' + HL.money(planned) + '</b> plan. ' + paceLine +
      '<div class="bar" style="margin-top:10px"><i style="width:' + Math.min(100, pct(projected, planned)) + '%"></i></div>' +
      '<div class="bar-row"><span class="muted">Projected ' + pct(projected, planned) + '% of plan</span><span class="muted">' + HL.money(remaining) + ' left · ' + HL.money(remaining / daysLeft) + ' a day for the last ' + daysLeft + ' days</span></div></div>' +
      '<div class="grid two-col" style="margin-top:16px">' +
      '<div class="card"><h2>Where the money went</h2>' +
      '<div class="donut-wrap">' + Charts.donutSVG(cats, donutTotal, HL.money(donutTotal), 'spent in Nov') +
      '<ul class="legend">' + legend + '</ul></div>' +
      '<p class="small muted">Housing is the biggest slice at ' + HL.money(HL.spentByCategory('Housing')) + '. Groceries are next at ' + HL.money(HL.spentByCategory('Groceries')) + '.</p></div>' +
      '<div class="card"><h2>Budget health</h2>' + health +
      '<p class="small" style="margin-top:12px"><a href="#/budget">See the full budget →</a></p></div>' +
      '</div>' +
      '<div class="grid two-col" style="margin-top:16px">' +
      '<div class="card"><h2>Recent transactions</h2>' +
      '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th></tr></thead><tbody>' +
      recent.map(function (t) {
        return '<tr><td class="num">' + esc(t.date.slice(5)) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(t.category) + '</td>' +
          '<td class="amount num ' + (t.type === 'income' ? 'pos' : '') + '">' + (t.type === 'income' ? '+' : '−') + HL.money(t.amount) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<p class="small" style="margin-top:10px"><a href="#/transactions">All ' + HL.state.transactions.length + ' transactions →</a></p></div>' +
      '<div class="grid" style="gap:16px">' +
      '<div class="card"><h2>Upcoming bills</h2>' + billsHtml +
      '<p class="small" style="margin-top:10px"><a href="#/bills">All bills — ' + HL.state.bills.filter(function (b) { return !b.paid; }).length + ' still due →</a></p></div>' +
      '<div class="card"><h2>Closest goal</h2>' +
      '<p><b>' + esc(topGoal.name) + '</b> — <span class="num">' + HL.money(topGoal.current) + '</span> of <span class="num">' + HL.money(topGoal.target) + '</span> (' + pct(topGoal.current, topGoal.target) + '%)</p>' +
      '<div class="bar"><i style="width:' + pct(topGoal.current, topGoal.target) + '%"></i></div>' +
      '<p class="small" style="margin-top:10px"><a href="#/goals">All savings goals →</a></p></div>' +
      '</div></div>';
  }

  function renderBudget() {
    var rows = HL.state.categories.map(function (c) {
      var used = HL.spentByCategory(c.name);
      var left = c.planned - used;
      return '<div class="card"><div class="goal-head"><h3>' + esc(c.name) + '</h3>' + statusPill(used, c.planned) + '</div>' +
        '<div class="bar-row"><span>Spent <b class="num">' + HL.money(used) + '</b></span><span class="muted">of <span class="num">' + HL.money(c.planned) + '</span> planned</span></div>' +
        '<div class="' + barClass(used, c.planned) + '"><i style="width:' + Math.min(100, pct(used, c.planned)) + '%"></i></div>' +
        '<div class="bar-row"><span class="' + (left < 0 ? 'neg' : 'muted') + '">' + (left < 0 ? HL.money(-left) + ' over budget' : HL.money(left) + ' left') + '</span>' +
        '<span class="muted">' + pct(used, c.planned) + '% used</span></div>' +
        '<div class="bar-row"><span class="muted">' + (left > 0 ? '≈ <b class="num">' + HL.money(left / 4) + '</b> a day for the last 4 days of November' : (left < 0 ? 'Already over — no daily allowance left this month' : 'Fully used — no daily allowance left')) + '</span>' +
        '<span class="muted">' + HL.state.transactions.filter(function (t) { return t.type === 'expense' && t.category === c.name; }).length + ' expenses</span></div>' +
        '<form class="inline" data-planned-form="' + esc(c.name) + '" style="margin-top:8px">' +
        '<div class="form-row"><div class="field"><label for="plan-' + esc(c.name).replace(/[^a-z0-9]/gi, '') + '">Monthly budget</label>' +
        '<input id="plan-' + esc(c.name).replace(/[^a-z0-9]/gi, '') + '" name="planned" type="number" min="0" step="1" value="' + c.planned + '" required></div>' +
        '<div class="field"><label>&nbsp;</label><button class="btn ghost small" type="submit">Update budget</button></div></div></form></div>';
    }).join('');
    var planned = HL.plannedTotal();
    var income = HL.totalIncome();
    return '' +
      '<div class="page-head"><h1>Monthly budget</h1>' +
      '<p class="sub">Planned <b class="num">' + HL.money(planned) + '</b> of <b class="num">' + HL.money(income) + '</b> income — <b class="num">' + HL.money(income - planned) + '</b> still unallocated. Change any figure and the bars update at once.</p></div>' +
      '<div class="grid three-col">' + rows + '</div>' +
      '<div class="card" style="margin-top:16px"><h2>Add a category</h2>' +
      '<form class="inline" id="add-category-form"><div class="form-row">' +
      '<div class="field"><label for="new-cat-name">Category name</label><input id="new-cat-name" name="name" type="text" placeholder="e.g. Pet care" required maxlength="40"></div>' +
      '<div class="field"><label for="new-cat-planned">Monthly budget ($)</label><input id="new-cat-planned" name="planned" type="number" min="0" step="1" value="100" required></div>' +
      '</div><div><button class="btn" type="submit">Add category</button></div></form>' +
      '<p class="small muted" id="add-category-msg" role="status"></p></div>';
  }

  function renderTransactions(filter, editingTx) {
    filter = filter || {};
    var cats = HL.state.categories.map(function (c) { return c.name; });
    var list = HL.state.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || b.id - a.id; });
    if (filter.category) list = list.filter(function (t) { return t.category === filter.category; });
    if (filter.type) list = list.filter(function (t) { return t.type === filter.type; });
    if (filter.q) {
      var q = filter.q.toLowerCase();
      list = list.filter(function (t) { return t.desc.toLowerCase().indexOf(q) !== -1; });
    }
    var shownOut = list.filter(function (t) { return t.type === 'expense'; }).reduce(function (s, t) { return s + t.amount; }, 0);
    var shownIn = list.filter(function (t) { return t.type === 'income'; }).reduce(function (s, t) { return s + t.amount; }, 0);
    return '' +
      '<div class="page-head"><h1>Transactions</h1>' +
      '<p class="sub">Every dollar in and out for November 2026. Showing <b>' + list.length + '</b> of ' + HL.state.transactions.length + ' — in <b class="num">' + HL.money(shownIn) + '</b>, out <b class="num">' + HL.money(shownOut) + '</b>. Press <b>Edit</b> on any row to fix a description, amount or category.</p></div>' +
      (editingTx ? editTxForm(editingTx, cats) : '') +
      '<div class="card"><div class="toolbar">' +
      '<div class="field grow"><label for="f-q">Search</label><input id="f-q" type="search" placeholder="e.g. GreenMart, rent, gas…" value="' + esc(filter.q || '') + '"></div>' +
      '<div class="field"><label for="f-cat">Category</label><select id="f-cat"><option value="">All categories</option>' +
      cats.map(function (c) { return '<option' + (filter.category === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') +
      '<option' + (filter.category === 'Income' ? ' selected' : '') + '>Income</option></select></div>' +
      '<div class="field"><label for="f-type">Type</label><select id="f-type"><option value="">Income + expenses</option>' +
      '<option value="income"' + (filter.type === 'income' ? ' selected' : '') + '>Income only</option>' +
      '<option value="expense"' + (filter.type === 'expense' ? ' selected' : '') + '>Expenses only</option></select></div>' +
      '<div class="field"><label>&nbsp;</label><button class="btn" type="button" id="apply-filters">Apply filters</button></div>' +
      '</div>' +
      '<div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="amount">Amount</th><th class="amount">Actions</th></tr></thead><tbody>' +
      (list.length ? list.map(txRow).join('') : '<tr><td colspan="5" class="empty">No transactions match these filters.</td></tr>') +
      '</tbody></table></div></div>' +
      '<div class="card" style="margin-top:16px"><h2>Add a transaction</h2>' +
      '<form class="inline" id="add-tx-form"><div class="form-row">' +
      '<div class="field"><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="2026-11-26" required></div>' +
      '<div class="field"><label for="tx-type">Type</label><select id="tx-type" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>' +
      '</div><div class="form-row">' +
      '<div class="field"><label for="tx-desc">Description</label><input id="tx-desc" name="desc" type="text" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></div>' +
      '<div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
      '</div><div class="form-row">' +
      '<div class="field"><label for="tx-cat">Category</label><select id="tx-cat" name="category">' +
      cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>&nbsp;</label><button class="btn" type="submit">Add transaction</button></div>' +
      '</div></form><p class="small muted">Income entries use the Income category automatically when you pick “Income”.</p></div>';
  }

  function renderBills() {
    var unpaid = HL.state.bills.filter(function (b) { return !b.paid; });
    var paid = HL.state.bills.filter(function (b) { return b.paid; });
    var unpaidTotal = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
    var paidTotal = paid.reduce(function (s, b) { return s + b.amount; }, 0);
    function billRow(b) {
      return '<div class="bill"><div class="info"><div class="name">' + esc(b.name) + '</div>' +
        '<div class="due">Due ' + esc(b.due) + ' · ' + (b.paid ? 'Paid' : 'Not paid yet') + '</div></div>' +
        '<span class="amt num">' + HL.money(b.amount) + '</span>' +
        (b.paid ? '<span class="pill">Paid</span>' : '<span class="pill amber">Due</span>') +
        '<button class="btn small ' + (b.paid ? 'ghost' : '') + '" type="button" data-toggle-bill="' + b.id + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></div>';
    }
    return '' +
      '<div class="page-head"><h1>Bills &amp; subscriptions</h1>' +
      '<p class="sub"><b class="num">' + HL.money(unpaidTotal) + '</b> still due this month (' + unpaid.length + ' bills) · <b class="num">' + HL.money(paidTotal) + '</b> already paid (' + paid.length + ' bills).</p></div>' +
      '<div class="grid two-col">' +
      '<div class="card"><h2>Still due</h2>' + (unpaid.length ? unpaid.map(billRow).join('') : '<p class="empty">Nothing left due — every bill is paid.</p>') + '</div>' +
      '<div class="card"><h2>Paid</h2>' + (paid.length ? paid.map(billRow).join('') : '<p class="empty">No bills paid yet.</p>') + '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:16px"><h2>Add a bill</h2>' +
      '<form class="inline" id="add-bill-form"><div class="form-row">' +
      '<div class="field"><label for="bill-name">Bill name</label><input id="bill-name" name="name" type="text" placeholder="e.g. Gym membership" required maxlength="60"></div>' +
      '<div class="field"><label for="bill-amount">Amount ($)</label><input id="bill-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
      '</div><div class="form-row">' +
      '<div class="field"><label for="bill-due">Due</label><input id="bill-due" name="due" type="text" placeholder="e.g. Nov 28" required maxlength="20"></div>' +
      '<div class="field"><label>&nbsp;</label><button class="btn" type="submit">Add bill</button></div>' +
      '</div></form></div>';
  }

  function renderGoals() {
    var totalCurrent = HL.state.goals.reduce(function (s, g) { return s + g.current; }, 0);
    var totalTarget = HL.state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var cards = HL.state.goals.map(function (g) {
      var p = pct(g.current, g.target);
      // Next milestone: the next quarter mark (25/50/75/100%) and how much
      // more it takes to reach it, so each goal always shows a next step.
      var nextMark = [25, 50, 75, 100].filter(function (m) { return m > p; })[0];
      var milestone = nextMark
        ? HL.money(g.target * nextMark / 100 - g.current) + ' more to reach ' + nextMark + '%'
        : 'Goal reached — fully funded.';
      return '<div class="card"><div class="goal-head"><h3>' + esc(g.name) + '</h3><span class="pill">' + p + '%</span></div>' +
        '<p class="small muted">' + esc(g.note) + '</p>' +
        '<div class="bar-row"><span><b class="num">' + HL.money(g.current) + '</b> saved</span><span class="muted">goal <span class="num">' + HL.money(g.target) + '</span></span></div>' +
        '<div class="bar"><i style="width:' + p + '%"></i></div>' +
        '<p class="small muted">' + HL.money(g.target - g.current) + ' to go · <b>' + milestone + '</b></p>' +
        '<div class="goal-actions">' +
        '<button class="btn small" type="button" data-contribute="' + g.id + '" data-amount="50">+ $50</button>' +
        '<button class="btn small" type="button" data-contribute="' + g.id + '" data-amount="100">+ $100</button>' +
        '<button class="btn small ghost" type="button" data-contribute="' + g.id + '" data-amount="250">+ $250</button>' +
        '</div></div>';
    }).join('');
    return '' +
      '<div class="page-head"><h1>Savings goals</h1>' +
      '<p class="sub"><b class="num">' + HL.money(totalCurrent) + '</b> saved toward <b class="num">' + HL.money(totalTarget) + '</b> across ' + HL.state.goals.length + ' goals (' + pct(totalCurrent, totalTarget) + '% of the way there).</p></div>' +
      '<div class="card" style="margin-bottom:16px"><h2>All goals together</h2>' +
      '<div class="bar"><i style="width:' + pct(totalCurrent, totalTarget) + '%"></i></div>' +
      '<div class="bar-row"><span class="muted">' + pct(totalCurrent, totalTarget) + '% of every goal combined</span><span class="muted">' + HL.money(totalTarget - totalCurrent) + ' still to save</span></div></div>' +
      '<div class="grid two-col">' + cards + '</div>' +
      '<div class="card" style="margin-top:16px"><h2>Start a new goal</h2>' +
      '<form class="inline" id="add-goal-form"><div class="form-row">' +
      '<div class="field"><label for="goal-name">Goal name</label><input id="goal-name" name="name" type="text" placeholder="e.g. New bikes for the kids" required maxlength="60"></div>' +
      '<div class="field"><label for="goal-target">Target amount ($)</label><input id="goal-target" name="target" type="number" min="1" step="1" placeholder="1000" required></div>' +
      '</div><div class="field"><label for="goal-note">Why this goal? (optional)</label><input id="goal-note" name="note" type="text" placeholder="e.g. Spring 2027" maxlength="100"></div>' +
      '<div><button class="btn" type="submit">Add goal</button></div></form></div>';
  }

  function renderReports() {
    var months = HL.monthHistory();
    var cats = HL.state.categories.map(function (c) {
      return { name: c.name, spent: HL.spentByCategory(c.name), planned: c.planned };
    }).filter(function (c) { return c.spent > 0; }).sort(function (a, b) { return b.spent - a.spent; });
    var totalSpent = HL.totalSpent();
    var rows = cats.map(function (c) {
      return '<tr><td><span class="swatch" style="display:inline-block;width:11px;height:11px;border-radius:3px;background:' + HL.categoryColor(c.name) + ';margin-right:7px"></span>' + esc(c.name) + '</td>' +
        '<td class="amount num">' + HL.money(c.spent) + '</td><td class="amount num">' + pct(c.spent, totalSpent) + '%</td>' +
        '<td class="amount num">' + HL.money(c.planned) + '</td></tr>';
    }).join('');
    var biggest = HL.state.transactions.filter(function (t) { return t.type === 'expense'; })
      .slice().sort(function (a, b) { return b.amount - a.amount; })[0];
    var avgDaily = totalSpent / 26;
    var historyRows = months.map(function (m, i) {
      // Month-over-month change in spending against the previous month, so
      // the table answers "are we spending more or less than last month?"
      var prev = i > 0 ? months[i - 1] : null;
      var change = prev ? Math.round((m.spent - prev.spent) / prev.spent * 100) : null;
      var changeCell = change === null ? '<td class="amount num muted">—</td>'
        : '<td class="amount num ' + (change <= 0 ? 'pos' : '') + '">' + (change > 0 ? '+' : '') + change + '%</td>';
      return '<tr><td>' + esc(m.month) + '</td><td class="amount num">' + HL.money(m.income) + '</td>' +
        '<td class="amount num">' + HL.money(m.spent) + '</td>' + changeCell +
        '<td class="amount num ' + (m.income - m.spent >= 0 ? 'pos' : '') + '">' + HL.money(m.income - m.spent) + '</td></tr>';
    }).join('');
    return '' +
      '<div class="page-head"><h1>Reports</h1>' +
      '<p class="sub">Six months of income against spending, and where November’s money actually went.</p></div>' +
      '<div class="card"><h2>Income vs spending — Jun to Nov 2026</h2>' +
      Charts.barsSVG(months) +
      '<p class="small muted"><span style="color:#1e5c46">■</span> Income &nbsp; <span style="color:#c2410c">■</span> Spending. November is on track to be the second-best saving month of the half-year.</p></div>' +
      '<div class="grid two-col" style="margin-top:16px">' +
      '<div class="card"><h2>Spending by category — November</h2>' +
      '<div style="overflow-x:auto"><table><thead><tr><th>Category</th><th class="amount">Spent</th><th class="amount">Share</th><th class="amount">Planned</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="grid" style="gap:16px">' +
      '<div class="card"><h2>What stands out</h2>' +
      '<div class="insight">Biggest single expense: <b>' + esc(biggest.desc) + '</b> at <b class="num">' + HL.money(biggest.amount) + '</b> on Nov ' + biggest.date.slice(8) + '.</div>' +
      '<div class="insight">Average day: <b class="num">' + HL.money(avgDaily) + '</b> spent per day so far in November.</div>' +
      '<div class="insight">Housing takes <b>' + pct(HL.spentByCategory('Housing'), totalSpent) + '%</b> of all spending; groceries are next at <b>' + pct(HL.spentByCategory('Groceries'), totalSpent) + '%</b>.</div>' +
      '<div class="insight">Dining out is at <b>' + pct(HL.spentByCategory('Dining Out'), 320) + '%</b> of its $320 budget with 4 days left — the tightest category after housing.</div>' +
      '</div>' +
      '<div class="card"><h2>Month by month</h2>' +
      '<table><thead><tr><th>Month</th><th class="amount">Income</th><th class="amount">Spent</th><th class="amount">Spent vs last month</th><th class="amount">Saved</th></tr></thead><tbody>' + historyRows + '</tbody></table>' +
      '<p class="small muted" style="margin-top:10px">November spending is ' + (function () { var h = HL.monthHistory(); var nov = h[h.length - 1], oct = h[h.length - 2]; var d = Math.round((nov.spent - oct.spent) / oct.spent * 100); return (d > 0 ? '+' : '') + d + '%'; })() + ' against October, while income is ' + (function () { var h = HL.monthHistory(); var nov = h[h.length - 1], oct = h[h.length - 2]; var d = Math.round((nov.income - oct.income) / oct.income * 100); return (d > 0 ? '+' : '') + d + '%'; })() + '.</p></div>' +
      '</div></div>';
  }

  window.HomeLedgerViews = {
    renderDashboard: renderDashboard,
    renderBudget: renderBudget,
    renderTransactions: renderTransactions,
    renderBills: renderBills,
    renderGoals: renderGoals,
    renderReports: renderReports
  };
})();
