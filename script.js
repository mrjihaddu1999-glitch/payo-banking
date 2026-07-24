document.addEventListener('DOMContentLoaded', () => {
  // --- State Management ---
  let balance = 4500.00;
  let isBalanceHidden = false;
  const userPin = "1234";

  const transactions = [
    { type: 'Add Money', amount: 1000, title: 'From BRAC Bank', time: '10 min ago', isPositive: true },
    { type: 'Pay Bill', amount: 500, title: 'DESCO Electricity', time: '1 hour ago', isPositive: false },
  ];

  // --- DOM Elements ---
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');
  const loginForm = document.getElementById('login-form');
  const loginPhone = document.getElementById('login-phone');
  const loginPin = document.getElementById('login-pin');
  const userPhoneDisplay = document.getElementById('user-phone-display');
  const logoutBtn = document.getElementById('logout-btn');

  const currentBalanceEl = document.getElementById('current-balance');
  const toggleBalanceBtn = document.getElementById('toggle-balance-btn');

  const actionCards = document.querySelectorAll('.action-card');
  const formPanels = document.querySelectorAll('.form-panel');

  const historyList = document.getElementById('history-list');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  const toastIcon = document.getElementById('toast-icon');

  // --- Utility Functions ---
  function showToast(message, isSuccess = true) {
    toastMessage.textContent = message;
    if (isSuccess) {
      toastIcon.className = "fa-solid fa-circle-check text-emerald-400 text-lg";
    } else {
      toastIcon.className = "fa-solid fa-circle-xmark text-rose-400 text-lg";
    }

    toast.classList.remove('opacity-0', 'pointer-events-none');
    setTimeout(() => {
      toast.classList.add('opacity-0', 'pointer-events-none');
    }, 3000);
  }

  function updateBalanceDisplay() {
    if (isBalanceHidden) {
      currentBalanceEl.textContent = '••••••••';
      toggleBalanceBtn.querySelector('span').textContent = 'Show';
      toggleBalanceBtn.querySelector('i').className = 'fa-solid fa-eye-slash text-xs';
    } else {
      currentBalanceEl.textContent = balance.toLocaleString('en-US', { minimumFractionDigits: 2 });
      toggleBalanceBtn.querySelector('span').textContent = 'Hide';
      toggleBalanceBtn.querySelector('i').className = 'fa-solid fa-eye text-xs';
    }
  }

  function renderHistory() {
    if (transactions.length === 0) {
      historyList.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">No recent transactions found.</p>`;
      return;
    }

    historyList.innerHTML = transactions.map(item => `
      <div class="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg ${item.isPositive ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'} flex items-center justify-center text-xs font-bold">
            <i class="fa-solid ${item.isPositive ? 'fa-arrow-down' : 'fa-arrow-up'}"></i>
          </div>
          <div>
            <h5 class="text-xs font-bold text-slate-700">${item.type}</h5>
            <p class="text-[11px] text-slate-400">${item.title} • ${item.time}</p>
          </div>
        </div>
        <span class="text-xs font-bold ${item.isPositive ? 'text-emerald-600' : 'text-slate-800'}">
          ${item.isPositive ? '+' : '-'}৳${item.amount.toLocaleString()}
        </span>
      </div>
    `).join('');
  }

  // --- Auth Handlers ---
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const phone = loginPhone.value.trim();
    const pin = loginPin.value.trim();

    if (pin === userPin) {
      userPhoneDisplay.textContent = `+880${phone}`;
      loginView.classList.add('hidden');
      dashboardView.classList.remove('hidden');
      dashboardView.classList.add('flex');
      showToast('Logged in successfully!');
      renderHistory();
      updateBalanceDisplay();
    } else {
      showToast('Invalid PIN! Default PIN is 1234', false);
    }
  });

  logoutBtn.addEventListener('click', () => {
    dashboardView.classList.add('hidden');
    dashboardView.classList.remove('flex');
    loginView.classList.remove('hidden');
    loginPin.value = '';
    showToast('Logged out safely.');
  });

  // --- UI Interactivity ---
  toggleBalanceBtn.addEventListener('click', () => {
    isBalanceHidden = !isBalanceHidden;
    updateBalanceDisplay();
  });

  actionCards.forEach(card => {
    card.addEventListener('click', () => {
      actionCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const target = card.getAttribute('data-target');
      formPanels.forEach(panel => {
        if (panel.id === `panel-${target}`) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      });
    });
  });

  // --- Transaction Form Submissions ---
  
  // 1. Add Money
  document.getElementById('form-add-money').addEventListener('submit', (e) => {
    e.preventDefault();
    const inputs = e.target.querySelectorAll('input, select');
    const method = inputs[0].value;
    const amount = parseFloat(inputs[2].value);
    const pin = inputs[3].value;

    if (pin !== userPin) return showToast('Incorrect PIN!', false);

    balance += amount;
    transactions.unshift({ type: 'Add Money', amount, title: method, time: 'Just now', isPositive: true });
    updateBalanceDisplay();
    renderHistory();
    e.target.reset();
    showToast(`Successfully added ৳${amount} to account!`);
  });

  // 2. Cash Out
  document.getElementById('form-cash-out').addEventListener('submit', (e) => {
    e.preventDefault();
    const inputs = e.target.querySelectorAll('input');
    const amount = parseFloat(inputs[1].value);
    const pin = inputs[2].value;

    if (pin !== userPin) return showToast('Incorrect PIN!', false);
    if (amount > balance) return showToast('Insufficient balance!', false);

    balance -= amount;
    transactions.unshift({ type: 'Cash Out', amount, title: `Agent ${inputs[0].value}`, time: 'Just now', isPositive: false });
    updateBalanceDisplay();
    renderHistory();
    e.target.reset();
    showToast(`Successfully cashed out ৳${amount}!`);
  });

  // 3. Transfer Money
  document.getElementById('form-transfer').addEventListener('submit', (e) => {
    e.preventDefault();
    const inputs = e.target.querySelectorAll('input');
    const amount = parseFloat(inputs[1].value);
    const pin = inputs[2].value;

    if (pin !== userPin) return showToast('Incorrect PIN!', false);
    if (amount > balance) return showToast('Insufficient balance!', false);

    balance -= amount;
    transactions.unshift({ type: 'Transfer', amount, title: `To ${inputs[0].value}`, time: 'Just now', isPositive: false });
    updateBalanceDisplay();
    renderHistory();
    e.target.reset();
    showToast(`Transferred ৳${amount} successfully!`);
  });

  // 4. Pay Bill
  document.getElementById('form-pay-bill').addEventListener('submit', (e) => {
    e.preventDefault();
    const biller = e.target.querySelector('select').value;
    const inputs = e.target.querySelectorAll('input');
    const amount = parseFloat(inputs[1].value);
    const pin = inputs[2].value;

    if (pin !== userPin) return showToast('Incorrect PIN!', false);
    if (amount > balance) return showToast('Insufficient balance!', false);

    balance -= amount;
    transactions.unshift({ type: 'Pay Bill', amount, title: biller, time: 'Just now', isPositive: false });
    updateBalanceDisplay();
    renderHistory();
    e.target.reset();
    showToast(`Paid ৳${amount} for ${biller}!`);
  });

  // 5. Get Bonus
  document.getElementById('form-get-bonus').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('coupon-code-input').value.trim().toUpperCase();

    let bonusAmount = 0;
    if (code === 'PAYOO50') bonusAmount = 50;
    else if (code === 'BONUS100') bonusAmount = 100;

    if (bonusAmount > 0) {
      balance += bonusAmount;
      transactions.unshift({ type: 'Bonus', amount: bonusAmount, title: `Coupon: ${code}`, time: 'Just now', isPositive: true });
      updateBalanceDisplay();
      renderHistory();
      e.target.reset();
      showToast(`Congratulations! You got ৳${bonusAmount} bonus!`);
    } else {
      showToast('Invalid Coupon Code!', false);
    }
  });

});