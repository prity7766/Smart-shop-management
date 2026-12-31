
document.addEventListener("DOMContentLoaded", function () {

    console.log("Expense Management Loaded Successfully");

    const expenseForm = document.getElementById("expenseForm");

    const expenseName = document.getElementById("expenseName");
    const expenseCategory = document.getElementById("expenseCategory");
    const expenseAmount = document.getElementById("expenseAmount");
    const expenseDate = document.getElementById("expenseDate");
    const expenseDescription = document.getElementById("expenseDescription");

    const expenseTableBody = document.getElementById("expenseTableBody");

    // Set today's date automatically
    expenseDate.value = new Date().toISOString().split("T")[0];

    // Get saved expenses
    function getExpenses() {

        try {
            const expenses = JSON.parse(
                localStorage.getItem("dukaanExpenses") || "[]"
            );

            return Array.isArray(expenses) ? expenses : [];

        } catch (error) {
            console.error("Unable to read expenses:", error);
            return [];
        }

    }

    // Save expenses
    function saveExpenses(expenses) {

        localStorage.setItem(
            "dukaanExpenses",
            JSON.stringify(expenses)
        );

    }

    // Update summary cards
    function updateSummary(expenses) {

        const today = new Date().toDateString();

        const todayTotal = expenses
            .filter(function (expense) {
                return new Date(expense.date + "T00:00:00").toDateString() === today;
            })
            .reduce(function (sum, expense) {
                return sum + Number(expense.amount);
            }, 0);

        const total = expenses.reduce(function (sum, expense) {
            return sum + Number(expense.amount);
        }, 0);

        document.getElementById("todayExpenses").textContent =
            "₹" + todayTotal.toFixed(2);

        document.getElementById("totalExpenses").textContent =
            "₹" + total.toFixed(2);

        document.getElementById("totalExpenseRecords").textContent =
            expenses.length;

    }

    // Display expense history
    function displayExpenses(expenses) {

        expenseTableBody.innerHTML = "";

        if (expenses.length === 0) {

            expenseTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">
                        No expenses recorded yet.
                    </td>
                </tr>
            `;

            return;
        }

        expenses.slice().reverse().forEach(function (expense) {

            const row = document.createElement("tr");

            const values = [
                expense.name,
                expense.category,
                expense.date,
                "₹" + Number(expense.amount).toFixed(2),
                expense.description || "-"
            ];

            values.forEach(function (value) {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);

            });

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.className = "btn btn-sm btn-danger";
            deleteButton.innerHTML = '<i class="bi bi-trash"></i>';
            deleteButton.title = "Delete expense";

            deleteButton.addEventListener("click", function () {

                if (confirm("Are you sure you want to delete this expense?")) {

                    const updatedExpenses = getExpenses().filter(
                        function (item) {
                            return item.id !== expense.id;
                        }
                    );

                    saveExpenses(updatedExpenses);
                    refreshExpenses();

                }

            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            expenseTableBody.appendChild(row);

        });

    }

    // Refresh page data
    function refreshExpenses() {

        const expenses = getExpenses();

        updateSummary(expenses);
        displayExpenses(expenses);

    }

    // Save new expense
    expenseForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const amount = Number(expenseAmount.value);

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Please enter a valid expense amount.");
            return;
        }

        const expense = {

            id: Date.now().toString() + Math.random().toString(16).slice(2),

            name: expenseName.value.trim(),

            category: expenseCategory.value,

            amount: amount,

            date: expenseDate.value,

            description: expenseDescription.value.trim()

        };

        const expenses = getExpenses();

        expenses.push(expense);

        try {

            saveExpenses(expenses);

            alert("Expense saved successfully!");

            expenseForm.reset();

            expenseDate.value = new Date().toISOString().split("T")[0];

            refreshExpenses();

        } catch (error) {

            console.error("Unable to save expense:", error);

            alert("Could not save expense. Please check browser storage.");

        }

    });

    // Initial load
    refreshExpenses();

});
