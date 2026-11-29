/* HomeLedger app: hash router and event wiring. One job: read the hash,
   render the matching page, and make every control on it work. */
(function () {
  'use strict';

  var HL = window.HomeLedger;
  var Views = window.HomeLedgerViews;
  var view = document.getElementById('view');
  var txFilter = { q: '', category: '', type: '' };
  var editingTxId = null; // id of the transaction whose edit form is open

  function route() {
    var hash = window.location.hash || '#/';
    var name = hash.replace(/^#\/?/, '').split('/')[0];
    var html;
    if (name === 'budget') html = Views.renderBudget();
    else if (name === 'transactions') {
      var editingTx = editingTxId === null ? null :
        HL.state.transactions.find(function (t) { return t.id === editingTxId; }) || null;
      html = Views.renderTransactions(txFilter, editingTx);
    }
    else if (name === 'bills') html = Views.renderBills();
    else if (name === 'goals') html = Views.renderGoals();
    else if (name === 'reports') html = Views.renderReports();
    else html = Views.renderDashboard();
    view.innerHTML = html;
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === name);
    });
    window.scrollTo(0, 0);
  }

  function rerender() { route(); }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    e.preventDefault();
    if (form.id === 'edit-tx-form') {
      var dataE = new FormData(form);
      var typeE = dataE.get('type');
      HL.updateTransaction(parseInt(dataE.get('txid'), 10), {
        date: dataE.get('date'),
        desc: String(dataE.get('desc')).trim(),
        category: typeE === 'income' ? 'Income' : dataE.get('category'),
        amount: parseFloat(dataE.get('amount')),
        type: typeE
      });
      editingTxId = null;
      rerender();
      return;
    }
    if (form.id === 'add-tx-form') {
      var data = new FormData(form);
      var type = data.get('type');
      HL.addTransaction({
        date: data.get('date'),
        desc: String(data.get('desc')).trim(),
        category: type === 'income' ? 'Income' : data.get('category'),
        amount: Math.round(parseFloat(data.get('amount')) * 100) / 100,
        type: type
      });
      rerender();
      return;
    }
    if (form.id === 'add-category-form') {
      var dataC = new FormData(form);
      var ok = HL.addCategory(String(dataC.get('name')).trim(), parseFloat(dataC.get('planned')) || 0);
      var msg = document.getElementById('add-category-msg');
      if (msg) msg.textContent = ok ? 'Category added.' : 'That category already exists.';
      if (ok) rerender();
      return;
    }
    if (form.id === 'add-bill-form') {
      var dataB = new FormData(form);
      HL.addBill({
        name: String(dataB.get('name')).trim(),
        amount: Math.round(parseFloat(dataB.get('amount')) * 100) / 100,
        due: String(dataB.get('due')).trim()
      });
      rerender();
      return;
    }
    if (form.id === 'add-goal-form') {
      var dataG = new FormData(form);
      HL.addGoal({
        name: String(dataG.get('name')).trim(),
        target: parseFloat(dataG.get('target')) || 0,
        note: String(dataG.get('note')).trim() || 'A new goal for the household.'
      });
      rerender();
      return;
    }
    if (form.hasAttribute('data-planned-form')) {
      var dataP = new FormData(form);
      HL.setPlanned(form.getAttribute('data-planned-form'), parseFloat(dataP.get('planned')) || 0);
      rerender();
    }
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-delete-tx],[data-edit-tx],[data-toggle-bill],[data-contribute],#apply-filters,#reset-demo,#cancel-edit-tx');
    if (!el) return;
    if (el.id === 'cancel-edit-tx') {
      editingTxId = null;
      rerender();
      return;
    }
    if (el.hasAttribute('data-edit-tx')) {
      editingTxId = parseInt(el.getAttribute('data-edit-tx'), 10);
      rerender();
      return;
    }
    if (el.id === 'reset-demo') {
      if (window.confirm('Reset HomeLedger to the original November demo data?')) {
        HL.reset();
        rerender();
      }
      return;
    }
    if (el.id === 'apply-filters') {
      txFilter.q = (document.getElementById('f-q') || {}).value || '';
      txFilter.category = (document.getElementById('f-cat') || {}).value || '';
      txFilter.type = (document.getElementById('f-type') || {}).value || '';
      rerender();
      return;
    }
    if (el.hasAttribute('data-delete-tx')) {
      HL.deleteTransaction(parseInt(el.getAttribute('data-delete-tx'), 10));
      rerender();
      return;
    }
    if (el.hasAttribute('data-toggle-bill')) {
      HL.toggleBill(parseInt(el.getAttribute('data-toggle-bill'), 10));
      rerender();
      return;
    }
    if (el.hasAttribute('data-contribute')) {
      HL.contributeGoal(parseInt(el.getAttribute('data-contribute'), 10), parseFloat(el.getAttribute('data-amount')));
      rerender();
    }
  });

  window.addEventListener('hashchange', route);
  route();
})();
