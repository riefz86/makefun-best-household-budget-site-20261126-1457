/* HomeLedger data: the Alvarez household, November 2026.
   Every figure below is real seed data for the demo month; the app
   recomputes all totals from these rows, never from hard-coded sums. */
(function () {
  'use strict';

  var KEY = 'homeledger-v1';

  var CATEGORY_COLORS = {
    'Housing': '#1e5c46',
    'Groceries': '#65a30d',
    'Dining Out': '#ea580c',
    'Transport': '#0284c7',
    'Utilities': '#7c3aed',
    'Health': '#db2777',
    'Entertainment': '#ca8a04',
    'Clothing': '#0d9488',
    'Kids & School': '#4f46e5',
    'Savings': '#16a34a',
    'Misc': '#64748b'
  };

  function seed() {
    return {
      household: 'The Alvarez Family',
      month: 'November 2026',
      monthLabel: 'November 2026',
      categories: [
        { name: 'Housing', planned: 1850 },
        { name: 'Groceries', planned: 720 },
        { name: 'Dining Out', planned: 320 },
        { name: 'Transport', planned: 410 },
        { name: 'Utilities', planned: 285 },
        { name: 'Health', planned: 240 },
        { name: 'Entertainment', planned: 180 },
        { name: 'Clothing', planned: 150 },
        { name: 'Kids & School', planned: 260 },
        { name: 'Savings', planned: 1400 },
        { name: 'Misc', planned: 120 }
      ],
      transactions: [
        { id: 1, date: '2026-11-01', desc: 'Rent — Maple Court Apt 4B', category: 'Housing', amount: 1850.00, type: 'expense' },
        { id: 2, date: '2026-11-01', desc: 'Salary — Maya (teacher)', category: 'Income', amount: 2700.00, type: 'income' },
        { id: 3, date: '2026-11-01', desc: 'Transfer to emergency fund', category: 'Savings', amount: 900.00, type: 'expense' },
        { id: 4, date: '2026-11-02', desc: 'GreenMart weekly shop', category: 'Groceries', amount: 128.40, type: 'expense' },
        { id: 5, date: '2026-11-02', desc: 'Gas — Shell on 5th', category: 'Transport', amount: 48.20, type: 'expense' },
        { id: 6, date: '2026-11-03', desc: 'Pizza night with the kids', category: 'Dining Out', amount: 42.50, type: 'expense' },
        { id: 7, date: '2026-11-04', desc: 'Electric bill — City Power', category: 'Utilities', amount: 86.40, type: 'expense' },
        { id: 8, date: '2026-11-05', desc: 'Internet — Fiber 300', category: 'Utilities', amount: 79.99, type: 'expense' },
        { id: 9, date: '2026-11-05', desc: 'School lunch money — Leo & Ana', category: 'Kids & School', amount: 64.60, type: 'expense' },
        { id: 10, date: '2026-11-06', desc: 'Hardware store — faucet washers', category: 'Misc', amount: 28.40, type: 'expense' },
        { id: 11, date: '2026-11-06', desc: 'Metro card top-up', category: 'Transport', amount: 65.00, type: 'expense' },
        { id: 12, date: '2026-11-07', desc: 'Pharmacy — allergy meds', category: 'Health', amount: 32.50, type: 'expense' },
        { id: 13, date: '2026-11-07', desc: 'Freelance design — Daniel', category: 'Income', amount: 640.00, type: 'income' },
        { id: 14, date: '2026-11-08', desc: 'GreenMart weekly shop', category: 'Groceries', amount: 96.75, type: 'expense' },
        { id: 15, date: '2026-11-08', desc: 'Streaming — movies', category: 'Entertainment', amount: 15.99, type: 'expense' },
        { id: 16, date: '2026-11-09', desc: 'Taco truck lunch', category: 'Dining Out', amount: 28.75, type: 'expense' },
        { id: 17, date: '2026-11-10', desc: 'Water bill', category: 'Utilities', amount: 38.50, type: 'expense' },
        { id: 18, date: '2026-11-10', desc: 'Kids shoes — Leo', category: 'Clothing', amount: 54.99, type: 'expense' },
        { id: 19, date: '2026-11-10', desc: 'Savings interest', category: 'Income', amount: 42.00, type: 'income' },
        { id: 20, date: '2026-11-11', desc: 'Art supplies — Ana', category: 'Kids & School', amount: 42.00, type: 'expense' },
        { id: 21, date: '2026-11-11', desc: 'Gas — Shell on 5th', category: 'Transport', amount: 52.40, type: 'expense' },
        { id: 22, date: '2026-11-12', desc: 'Fresh Market — produce', category: 'Groceries', amount: 84.20, type: 'expense' },
        { id: 23, date: '2026-11-12', desc: 'Movie night — four tickets', category: 'Entertainment', amount: 38.00, type: 'expense' },
        { id: 24, date: '2026-11-13', desc: 'Dentist copay — Maya', category: 'Health', amount: 45.00, type: 'expense' },
        { id: 25, date: '2026-11-14', desc: 'Sushi dinner', category: 'Dining Out', amount: 68.90, type: 'expense' },
        { id: 26, date: '2026-11-14', desc: 'Birthday gift — Grandma', category: 'Misc', amount: 45.80, type: 'expense' },
        { id: 27, date: '2026-11-15', desc: 'Salary — Maya (teacher)', category: 'Income', amount: 2700.00, type: 'income' },
        { id: 28, date: '2026-11-15', desc: 'GreenMart weekly shop', category: 'Groceries', amount: 112.60, type: 'expense' },
        { id: 29, date: '2026-11-15', desc: 'Transfer to vacation fund', category: 'Savings', amount: 500.00, type: 'expense' },
        { id: 30, date: '2026-11-15', desc: 'Concert tickets — folk night', category: 'Entertainment', amount: 58.76, type: 'expense' },
        { id: 31, date: '2026-11-16', desc: 'Car insurance — monthly', category: 'Transport', amount: 120.00, type: 'expense' },
        { id: 32, date: '2026-11-17', desc: 'Tutoring — Leo, maths', category: 'Kids & School', amount: 80.00, type: 'expense' },
        { id: 33, date: '2026-11-17', desc: 'Coffee house — Daniel', category: 'Dining Out', amount: 24.60, type: 'expense' },
        { id: 34, date: '2026-11-18', desc: 'Phone bill — family plan', category: 'Utilities', amount: 36.41, type: 'expense' },
        { id: 35, date: '2026-11-18', desc: 'Refund — returned headphones', category: 'Income', amount: 18.00, type: 'income' },
        { id: 36, date: '2026-11-19', desc: 'Bulk Foods — pantry stock-up', category: 'Groceries', amount: 98.45, type: 'expense' },
        { id: 37, date: '2026-11-19', desc: 'Winter jacket — Ana', category: 'Clothing', amount: 35.00, type: 'expense' },
        { id: 38, date: '2026-11-20', desc: 'Gas — Shell on 5th', category: 'Transport', amount: 46.20, type: 'expense' },
        { id: 39, date: '2026-11-21', desc: 'Burger joint — Saturday lunch', category: 'Dining Out', amount: 36.40, type: 'expense' },
        { id: 40, date: '2026-11-21', desc: 'Freelance design — Daniel', category: 'Income', amount: 750.00, type: 'income' },
        { id: 41, date: '2026-11-22', desc: 'Vitamins & supplements', category: 'Health', amount: 19.00, type: 'expense' },
        { id: 42, date: '2026-11-23', desc: 'GreenMart weekly shop', category: 'Groceries', amount: 92.00, type: 'expense' },
        { id: 43, date: '2026-11-23', desc: 'Board game — family night', category: 'Entertainment', amount: 30.00, type: 'expense' },
        { id: 44, date: '2026-11-24', desc: 'Thai takeout', category: 'Dining Out', amount: 52.00, type: 'expense' },
        { id: 45, date: '2026-11-24', desc: 'Field trip fee — Leo', category: 'Kids & School', amount: 28.00, type: 'expense' },
        { id: 46, date: '2026-11-25', desc: 'Rideshare — airport run', category: 'Transport', amount: 25.00, type: 'expense' },
        { id: 47, date: '2026-11-26', desc: 'Bakery — Thanksgiving pies', category: 'Dining Out', amount: 34.00, type: 'expense' }
      ],
      bills: [
        { id: 1, name: 'Rent — Maple Court Apt 4B', amount: 1850.00, due: 'Nov 1', paid: true },
        { id: 2, name: 'Electric — City Power', amount: 86.40, due: 'Nov 4', paid: true },
        { id: 3, name: 'Internet — Fiber 300', amount: 79.99, due: 'Nov 5', paid: true },
        { id: 4, name: 'Streaming — movies', amount: 15.99, due: 'Nov 8', paid: true },
        { id: 5, name: 'Water bill', amount: 38.50, due: 'Nov 10', paid: true },
        { id: 6, name: 'Car insurance — monthly', amount: 120.00, due: 'Nov 16', paid: true },
        { id: 7, name: 'Phone — family plan', amount: 36.41, due: 'Nov 18', paid: true },
        { id: 8, name: 'Credit card — minimum', amount: 320.00, due: 'Nov 27', paid: false },
        { id: 9, name: 'Gym membership', amount: 45.00, due: 'Nov 28', paid: false },
        { id: 10, name: 'Piano lessons — Ana', amount: 95.00, due: 'Nov 30', paid: false }
      ],
      goals: [
        { id: 1, name: 'Emergency fund', current: 8200, target: 10000, note: 'Six months of essentials, nearly there.' },
        { id: 2, name: 'Family vacation — coast trip', current: 1450, target: 2400, note: 'July 2027: cabin, train tickets, food.' },
        { id: 3, name: 'New car — replace the 2011 sedan', current: 3100, target: 9000, note: 'Saving $400 a month toward a used hybrid.' },
        { id: 4, name: 'Home down payment', current: 12400, target: 25000, note: 'Halfway to a 10% down payment.' }
      ],
      history: [
        { month: 'Jun', income: 6720, spent: 5480 },
        { month: 'Jul', income: 6850, spent: 5610 },
        { month: 'Aug', income: 6900, spent: 5920 },
        { month: 'Sep', income: 6780, spent: 5340 },
        { month: 'Oct', income: 6910, spent: 5505 }
      ],
      nextId: { tx: 48, bill: 11, goal: 5 }
    };
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* corrupted storage: fall back to seed */ }
    return seed();
  }

  var state = load();

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: keep in-memory state */ }
  }

  function money(n) {
    var neg = n < 0;
    var abs = Math.abs(n);
    var s = abs.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-$' : '$') + s;
  }

  function totalIncome() {
    return state.transactions.reduce(function (s, t) { return t.type === 'income' ? s + t.amount : s; }, 0);
  }
  function totalSpent() {
    return state.transactions.reduce(function (s, t) { return t.type === 'expense' ? s + t.amount : s; }, 0);
  }
  function spentByCategory(name) {
    return state.transactions.reduce(function (s, t) {
      return (t.type === 'expense' && t.category === name) ? s + t.amount : s;
    }, 0);
  }
  function plannedTotal() {
    return state.categories.reduce(function (s, c) { return s + c.planned; }, 0);
  }
  function categoryColor(name) {
    return CATEGORY_COLORS[name] || '#64748b';
  }
  function monthHistory() {
    var h = state.history.slice();
    h.push({ month: 'Nov', income: totalIncome(), spent: totalSpent() });
    return h;
  }

  window.HomeLedger = {
    state: state,
    save: save,
    money: money,
    totalIncome: totalIncome,
    totalSpent: totalSpent,
    spentByCategory: spentByCategory,
    plannedTotal: plannedTotal,
    categoryColor: categoryColor,
    monthHistory: monthHistory,
    reset: function () {
      // Rebuild the seed data IN PLACE: window.HomeLedger.state is the
      // very object the views read, so replacing the variable with a new
      // object would leave the views (and any code holding .state) looking
      // at the stale pre-reset month while save() wrote the fresh one.
      var fresh = seed();
      Object.keys(state).forEach(function (k) { delete state[k]; });
      Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
      save();
    },
    addTransaction: function (tx) {
      tx.id = state.nextId.tx++;
      state.transactions.push(tx);
      state.transactions.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id; });
      save();
    },
    deleteTransaction: function (id) {
      state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
      save();
    },
    updateTransaction: function (id, fields) {
      // Edit one transaction in place: date, description, category, amount
      // and type all change, then the list is re-sorted by date and saved.
      // Totals everywhere else recompute from these rows, so an edit flows
      // straight into the dashboard, budget bars and reports.
      var t = state.transactions.find(function (x) { return x.id === id; });
      if (!t) return false;
      if (fields.date) t.date = fields.date;
      if (fields.desc) t.desc = fields.desc;
      if (fields.category) t.category = fields.category;
      if (typeof fields.amount === 'number' && isFinite(fields.amount) && fields.amount > 0) {
        t.amount = Math.round(fields.amount * 100) / 100;
      }
      if (fields.type === 'income' || fields.type === 'expense') {
        t.type = fields.type;
        if (t.type === 'income') t.category = 'Income';
      }
      state.transactions.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id; });
      save();
      return true;
    },
    setPlanned: function (name, planned) {
      var c = state.categories.find(function (x) { return x.name === name; });
      if (c) { c.planned = planned; save(); }
    },
    addCategory: function (name, planned) {
      if (state.categories.some(function (x) { return x.name === name; })) return false;
      state.categories.push({ name: name, planned: planned });
      save();
      return true;
    },
    toggleBill: function (id) {
      var b = state.bills.find(function (x) { return x.id === id; });
      if (b) { b.paid = !b.paid; save(); }
    },
    addBill: function (bill) {
      bill.id = state.nextId.bill++;
      bill.paid = false;
      state.bills.push(bill);
      save();
    },
    contributeGoal: function (id, amount) {
      var g = state.goals.find(function (x) { return x.id === id; });
      if (g) { g.current = Math.min(g.target, Math.round((g.current + amount) * 100) / 100); save(); }
    },
    addGoal: function (goal) {
      goal.id = state.nextId.goal++;
      goal.current = 0;
      state.goals.push(goal);
      save();
    }
  };
})();
