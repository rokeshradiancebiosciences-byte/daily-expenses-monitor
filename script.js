// Multiple Users
const USERS = {
  "home": "1234",
  "dad": "1111",
  "mom": "2222",
  "child": "3333"
};

let currentUser = "";
let userExpenses = {};
let userBudget = {};

// Login Function
function login() {
  let u = document.getElementById("username").value;
  let p = document.getElementById("password").value;
  if (USERS[u] && USERS[u] === p) {
    currentUser = u;
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("appPage").classList.remove("hidden");
    document.getElementById("currentUser").innerText = u;
    if (!userExpenses[u]) userExpenses[u] = [];
    if (!userBudget[u]) userBudget[u] = 0;
    updateTable();
    updateBudgetUI();
  } else {
    document.getElementById("loginError").innerText = "Invalid username or password!";
  }
}

// Set Budget
function setBudget() {
  let b = parseFloat(document.getElementById("budgetInput").value);
  if (!b || b <= 0) {
    alert("Please enter a valid budget!");
    return;
  }
  userBudget[currentUser] = b;
  updateBudgetUI();
}

// Update Budget UI
function updateBudgetUI() {
  let budget = userBudget[currentUser] || 0;
  let spent = getMonthlyTotal();
  let remaining = budget - spent;

  document.getElementById("budgetInfo").innerText =
    `Budget: ₹${budget} | Spent: ₹${spent} | Remaining: ₹${remaining}`;

  let percent = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  let progressBar = document.getElementById("budgetProgress");
  progressBar.style.width = percent + "%";
  progressBar.innerText = Math.round(percent) + "%";
  progressBar.style.background = percent < 70 ? "#10b981" : (percent < 100 ? "#f59e0b" : "#ef4444");
}

// Add Expense
function addExpense() {
  let date = document.getElementById("date").value;
  let amount = parseFloat(document.getElementById("amount").value);
  let category = document.getElementById("category").value;
  let note = document.getElementById("note").value;

  if (!date || !amount) {
    alert("Please fill Date and Amount!");
    return;
  }

  userExpenses[currentUser].push({ date, amount, category, note });
  updateTable();
  updateBudgetUI();
}

// Update Expense Table
function updateTable() {
  let table = document.getElementById("expenseTable");
  table.innerHTML = "";
  let total = 0;
  userExpenses[currentUser].forEach((exp, index) => {
    total += exp.amount;
    table.innerHTML += `
      <tr>
        <td>${exp.date}</td>
        <td>${exp.category}</td>
        <td>₹${exp.amount}</td>
        <td>${exp.note || "-"}</td>
        <td><button style="background:#dc2626;" onclick="deleteExpense(${index})">Delete</button></td>
      </tr>`;
  });
  document.getElementById("totalAmount").innerText = "Total: ₹" + total;
}

// Delete Expense
function deleteExpense(index) {
  userExpenses[currentUser].splice(index, 1);
  updateTable();
  updateBudgetUI();
}

// Reset Expenses
function resetExpenses() {
  if (confirm("Are you sure to reset all expenses?")) {
    userExpenses[currentUser] = [];
    updateTable();
    updateBudgetUI();
  }
}

// Get Monthly Total
function getMonthlyTotal() {
  let month = new Date().toISOString().slice(0,7); // YYYY-MM
  return userExpenses[currentUser]
    .filter(exp => exp.date.startsWith(month))
    .reduce((sum, exp) => sum + exp.amount, 0);
}

// Export to Excel
function exportExcel() {
  let ws_data = [["Date", "Category", "Amount (₹)", "Note"]];
  userExpenses[currentUser].forEach(exp => {
    ws_data.push([exp.date, exp.category, exp.amount, exp.note || ""]);
  });

  let wb = XLSX.utils.book_new();
  let ws = XLSX.utils.aoa_to_sheet(ws_data);
  XLSX.utils.book_append_sheet(wb, ws, "Expenses");
  XLSX.writeFile(wb, `${currentUser}_expenses.xlsx`);
}
