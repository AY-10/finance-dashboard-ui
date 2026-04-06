const STORAGE_KEY = "finance-dashboard-ui-state";

const defaultTransactions = [
  {
    id: 1,
    date: "2026-01-05",
    description: "Salary",
    amount: 85000,
    category: "Salary",
    type: "income",
  },
  {
    id: 2,
    date: "2026-01-09",
    description: "Rent",
    amount: 22000,
    category: "Housing",
    type: "expense",
  },
  {
    id: 3,
    date: "2026-01-12",
    description: "Groceries",
    amount: 5400,
    category: "Food",
    type: "expense",
  },
  {
    id: 4,
    date: "2026-02-05",
    description: "Salary",
    amount: 85000,
    category: "Salary",
    type: "income",
  },
  {
    id: 5,
    date: "2026-02-15",
    description: "Freelance UI Gig",
    amount: 18000,
    category: "Freelance",
    type: "income",
  },
  {
    id: 6,
    date: "2026-02-18",
    description: "Movie & Dinner",
    amount: 3200,
    category: "Entertainment",
    type: "expense",
  },
  {
    id: 7,
    date: "2026-03-03",
    description: "Electricity Bill",
    amount: 2700,
    category: "Utilities",
    type: "expense",
  },
  {
    id: 8,
    date: "2026-03-05",
    description: "Salary",
    amount: 85000,
    category: "Salary",
    type: "income",
  },
  {
    id: 9,
    date: "2026-03-07",
    description: "Mutual Fund SIP",
    amount: 9000,
    category: "Investments",
    type: "expense",
  },
  {
    id: 10,
    date: "2026-03-21",
    description: "Cab + Travel",
    amount: 4400,
    category: "Travel",
    type: "expense",
  },
  {
    id: 11,
    date: "2026-04-02",
    description: "Salary",
    amount: 85000,
    category: "Salary",
    type: "income",
  },
  {
    id: 12,
    date: "2026-04-04",
    description: "Laptop Accessory Sale",
    amount: 5000,
    category: "Other",
    type: "income",
  },
];

const state = {
  role: "viewer",
  transactions: [],
  filters: {
    search: "",
    type: "all",
    category: "all",
  },
  sort: {
    by: "date",
    dir: "desc",
  },
  theme: "light",
};

const dom = {
  roleSelect: document.getElementById("roleSelect"),
  themeToggle: document.getElementById("themeToggle"),
  summaryCards: document.getElementById("summaryCards"),
  trendContainer: document.getElementById("trendContainer"),
  categoryContainer: document.getElementById("categoryContainer"),
  txBody: document.getElementById("txBody"),
  emptyState: document.getElementById("emptyState"),
  searchInput: document.getElementById("searchInput"),
  typeFilter: document.getElementById("typeFilter"),
  categoryFilter: document.getElementById("categoryFilter"),
  addTxnBtn: document.getElementById("addTxnBtn"),
  insights: document.getElementById("insights"),
  txnDialog: document.getElementById("txnDialog"),
  txnForm: document.getElementById("txnForm"),
  dialogTitle: document.getElementById("dialogTitle"),
  txnId: document.getElementById("txnId"),
  txnDate: document.getElementById("txnDate"),
  txnDescription: document.getElementById("txnDescription"),
  txnAmount: document.getElementById("txnAmount"),
  txnCategory: document.getElementById("txnCategory"),
  txnType: document.getElementById("txnType"),
  cancelDialog: document.getElementById("cancelDialog"),
};

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    state.transactions = [...defaultTransactions];
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    state.role = parsed.role || state.role;
    state.theme = parsed.theme || state.theme;
    state.transactions =
      Array.isArray(parsed.transactions) && parsed.transactions.length > 0
        ? parsed.transactions
        : [...defaultTransactions];
  } catch {
    state.transactions = [...defaultTransactions];
  }
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      role: state.role,
      theme: state.theme,
      transactions: state.transactions,
    }),
  );
}

function fmtCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function fmtDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getTotals(items) {
  const income = items
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + Number(t.amount), 0);
  const expenses = items
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + Number(t.amount), 0);
  return {
    income,
    expenses,
    balance: income - expenses,
  };
}

function getMonthKey(dateText) {
  const d = new Date(dateText);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
}

function getTrendData(items) {
  const byMonth = new Map();

  items
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach((t) => {
      const key = getMonthKey(t.date);
      const sign = t.type === "income" ? 1 : -1;
      byMonth.set(key, (byMonth.get(key) || 0) + sign * Number(t.amount));
    });

  const points = [];
  let running = 0;
  [...byMonth.entries()].forEach(([month, net]) => {
    running += net;
    points.push({ month, value: running });
  });

  return points;
}

function renderSummary() {
  const { income, expenses, balance } = getTotals(state.transactions);
  const savingsRate =
    income > 0 ? ((balance / income) * 100).toFixed(1) : "0.0";

  const cards = [
    {
      label: "Total Balance",
      value: fmtCurrency(balance),
      sub: `Savings rate: ${savingsRate}%`,
    },
    { label: "Income", value: fmtCurrency(income), sub: "All tracked inflows" },
    {
      label: "Expenses",
      value: fmtCurrency(expenses),
      sub: "All tracked outflows",
    },
  ];

  dom.summaryCards.innerHTML = cards
    .map(
      (card, idx) => `
      <article class="card" style="animation-delay:${idx * 80}ms">
        <p>${card.label}</p>
        <div class="value">${card.value}</div>
        <p class="sub">${card.sub}</p>
      </article>`,
    )
    .join("");
}

function renderTrendChart() {
  const trend = getTrendData(state.transactions);

  if (trend.length < 2) {
    dom.trendContainer.innerHTML =
      '<p class="empty">Not enough data for trend visualization.</p>';
    return;
  }

  const values = trend.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = max - min || 1;

  const chartW = 620;
  const chartH = 180;
  const pointsText = trend
    .map((point, i) => {
      const x = (i / (trend.length - 1)) * chartW;
      const y = chartH - ((point.value - min) / spread) * chartH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const labels = trend
    .map((p) => `<span>${monthLabel(p.month)}</span>`)
    .join("");

  dom.trendContainer.innerHTML = `
    <svg class="trend-svg" viewBox="0 0 ${chartW} ${chartH}" role="img" aria-label="Balance trend">
      <polyline fill="none" stroke="var(--line)" stroke-width="1" points="0,${chartH - 1} ${chartW},${chartH - 1}"></polyline>
      <polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${pointsText}"></polyline>
      <circle cx="${chartW}" cy="${pointsText.split(" ").at(-1).split(",")[1]}" r="4" fill="var(--accent)"></circle>
    </svg>
    <div class="axis-labels">${labels}</div>
  `;
}

function renderCategoryChart() {
  const expenseItems = state.transactions.filter((t) => t.type === "expense");
  const total = expenseItems.reduce((acc, t) => acc + Number(t.amount), 0);

  if (!expenseItems.length || total === 0) {
    dom.categoryContainer.innerHTML =
      '<p class="empty">No expense data to display category breakdown.</p>';
    return;
  }

  const categories = {};
  expenseItems.forEach((t) => {
    categories[t.category] = (categories[t.category] || 0) + Number(t.amount);
  });

  const rows = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .map(([name, amount]) => {
      const pct = ((amount / total) * 100).toFixed(1);
      return `
        <div class="cat-row">
          <span>${name}</span>
          <div class="cat-bar"><span style="width:${pct}%"></span></div>
          <strong>${pct}%</strong>
        </div>`;
    })
    .join("");

  dom.categoryContainer.innerHTML = rows;
}

function getFilteredTransactions() {
  const search = state.filters.search.trim().toLowerCase();

  const filtered = state.transactions.filter((t) => {
    const byType =
      state.filters.type === "all" || t.type === state.filters.type;
    const byCategory =
      state.filters.category === "all" || t.category === state.filters.category;

    const searchHit =
      search.length === 0 ||
      t.description.toLowerCase().includes(search) ||
      t.category.toLowerCase().includes(search) ||
      String(t.amount).includes(search) ||
      t.date.includes(search);

    return byType && byCategory && searchHit;
  });

  const sorted = filtered.sort((a, b) => {
    const field = state.sort.by;
    let valA = a[field];
    let valB = b[field];

    if (field === "date") {
      valA = new Date(a.date).getTime();
      valB = new Date(b.date).getTime();
    }

    if (field === "amount") {
      valA = Number(a.amount);
      valB = Number(b.amount);
    }

    const direction = state.sort.dir === "asc" ? 1 : -1;
    return valA > valB ? direction : -direction;
  });

  return sorted;
}

function renderCategoryFilterOptions() {
  const categories = [
    ...new Set(state.transactions.map((t) => t.category)),
  ].sort();
  const current = state.filters.category;

  dom.categoryFilter.innerHTML =
    '<option value="all">All Categories</option>' +
    categories.map((c) => `<option value="${c}">${c}</option>`).join("");

  if (["all", ...categories].includes(current)) {
    dom.categoryFilter.value = current;
  } else {
    state.filters.category = "all";
    dom.categoryFilter.value = "all";
  }
}

function renderTransactions() {
  const items = getFilteredTransactions();

  dom.emptyState.classList.toggle("hidden", items.length > 0);

  dom.txBody.innerHTML = items
    .map(
      (t) => `
      <tr>
        <td>${fmtDate(t.date)}</td>
        <td>${t.description}</td>
        <td>${t.category}</td>
        <td><span class="pill ${t.type}">${t.type}</span></td>
        <td class="amount-${t.type}">${t.type === "expense" ? "-" : "+"}${fmtCurrency(Number(t.amount))}</td>
        <td class="admin-only">
          <button class="small-btn edit-btn" data-id="${t.id}" type="button">Edit</button>
        </td>
      </tr>`,
    )
    .join("");
}

function renderInsights() {
  const expenseItems = state.transactions.filter((t) => t.type === "expense");

  const categoryTotals = {};
  expenseItems.forEach((t) => {
    categoryTotals[t.category] =
      (categoryTotals[t.category] || 0) + Number(t.amount);
  });

  const highest = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  const monthTotals = {};
  state.transactions.forEach((t) => {
    const key = getMonthKey(t.date);
    if (!monthTotals[key]) {
      monthTotals[key] = { income: 0, expense: 0 };
    }
    monthTotals[key][t.type] += Number(t.amount);
  });

  const months = Object.keys(monthTotals).sort();
  const currentMonth = months.at(-1);
  const prevMonth = months.at(-2);

  const currentExpense = currentMonth ? monthTotals[currentMonth].expense : 0;
  const prevExpense = prevMonth ? monthTotals[prevMonth].expense : 0;
  let expenseChangeText = "Not enough month data";

  if (prevMonth && prevExpense > 0) {
    const diffPct = (
      ((currentExpense - prevExpense) / prevExpense) *
      100
    ).toFixed(1);
    const direction = diffPct >= 0 ? "up" : "down";
    expenseChangeText = `${Math.abs(diffPct)}% ${direction} vs previous month`;
  }

  const totals = getTotals(state.transactions);
  const savingsRate =
    totals.income > 0 ? ((totals.balance / totals.income) * 100).toFixed(1) : 0;

  const cards = [
    {
      title: "Highest Spending Category",
      text: highest
        ? `${highest[0]} at ${fmtCurrency(highest[1])}`
        : "No spending records yet",
    },
    {
      title: "Monthly Expense Comparison",
      text: expenseChangeText,
    },
    {
      title: "Observation",
      text:
        savingsRate >= 20
          ? `Strong saving trend at ${savingsRate}% savings rate`
          : `Savings rate is ${savingsRate}%. Consider reducing flexible spending.`,
    },
  ];

  dom.insights.innerHTML = cards
    .map(
      (c) => `
      <article class="insight">
        <h3>${c.title}</h3>
        <p>${c.text}</p>
      </article>`,
    )
    .join("");
}

function updateRoleUI() {
  const isAdmin = state.role === "admin";
  dom.addTxnBtn.classList.toggle("hidden", !isAdmin);
  document.querySelectorAll(".admin-only").forEach((el) => {
    el.classList.toggle("hidden", !isAdmin);
  });
}

function openDialog(transaction) {
  if (state.role !== "admin") {
    return;
  }

  const editMode = Boolean(transaction);
  dom.dialogTitle.textContent = editMode
    ? "Edit Transaction"
    : "Add Transaction";
  dom.txnId.value = editMode ? String(transaction.id) : "";
  dom.txnDate.value = editMode
    ? transaction.date
    : new Date().toISOString().slice(0, 10);
  dom.txnDescription.value = editMode ? transaction.description : "";
  dom.txnAmount.value = editMode ? String(transaction.amount) : "";
  dom.txnCategory.value = editMode ? transaction.category : "";
  dom.txnType.value = editMode ? transaction.type : "income";

  dom.txnDialog.showModal();
}

function closeDialog() {
  dom.txnDialog.close();
  dom.txnForm.reset();
}

function upsertTransactionFromForm(event) {
  event.preventDefault();

  const payload = {
    id: dom.txnId.value ? Number(dom.txnId.value) : Date.now(),
    date: dom.txnDate.value,
    description: dom.txnDescription.value.trim(),
    amount: Number(dom.txnAmount.value),
    category: dom.txnCategory.value.trim(),
    type: dom.txnType.value,
  };

  if (
    !payload.date ||
    !payload.description ||
    !payload.category ||
    payload.amount <= 0
  ) {
    return;
  }

  const idx = state.transactions.findIndex((t) => t.id === payload.id);

  if (idx >= 0) {
    state.transactions[idx] = payload;
  } else {
    state.transactions.push(payload);
  }

  saveState();
  renderAll();
  closeDialog();
}

function applyTheme() {
  document.body.classList.toggle("dark", state.theme === "dark");
  dom.themeToggle.textContent = state.theme === "dark" ? "Light" : "Dark";
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
  saveState();
}

function renderAll() {
  renderSummary();
  renderTrendChart();
  renderCategoryChart();
  renderCategoryFilterOptions();
  renderTransactions();
  renderInsights();
  updateRoleUI();
}

function bindEvents() {
  dom.roleSelect.addEventListener("change", (e) => {
    state.role = e.target.value;
    saveState();
    renderAll();
  });

  dom.themeToggle.addEventListener("click", toggleTheme);

  dom.searchInput.addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    renderTransactions();
  });

  dom.typeFilter.addEventListener("change", (e) => {
    state.filters.type = e.target.value;
    renderTransactions();
  });

  dom.categoryFilter.addEventListener("change", (e) => {
    state.filters.category = e.target.value;
    renderTransactions();
  });

  document.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sortBy = btn.dataset.sort;
      if (state.sort.by === sortBy) {
        state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
      } else {
        state.sort.by = sortBy;
        state.sort.dir = sortBy === "amount" ? "desc" : "asc";
      }
      renderTransactions();
    });
  });

  dom.txBody.addEventListener("click", (e) => {
    const editBtn = e.target.closest(".edit-btn");
    if (!editBtn || state.role !== "admin") {
      return;
    }

    const tx = state.transactions.find(
      (t) => t.id === Number(editBtn.dataset.id),
    );
    if (tx) {
      openDialog(tx);
    }
  });

  dom.addTxnBtn.addEventListener("click", () => openDialog());
  dom.cancelDialog.addEventListener("click", closeDialog);
  dom.txnForm.addEventListener("submit", upsertTransactionFromForm);
}

function init() {
  loadState();
  dom.roleSelect.value = state.role;
  applyTheme();
  bindEvents();
  renderAll();
}

init();
