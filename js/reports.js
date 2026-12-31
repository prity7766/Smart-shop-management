
document.addEventListener("DOMContentLoaded", function () {

    console.log("Reports JS Loaded Successfully");

    // ==========================================
    // 1. GET SALES FROM LOCAL STORAGE
    // ==========================================

    function getSales() {

        try {

            const sales = JSON.parse(
                localStorage.getItem("dukaanSales") || "[]"
            );

            return Array.isArray(sales) ? sales : [];

        } catch (error) {

            console.error("Unable to read sales:", error);

            return [];

        }

    }


    // ==========================================
    // 2. GET EXPENSES FROM LOCAL STORAGE
    // ==========================================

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


    // ==========================================
    // 3. DATE HELPERS
    // ==========================================

    function getLocalDateKey(date) {

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return year + "-" + month + "-" + day;

    }


    function getRecordDate(record) {

        if (!record.date) {
            return "";
        }

        // Handles YYYY-MM-DD and ISO date strings.
        return String(record.date).slice(0, 10);

    }


    function formatDate(dateString) {

        if (!dateString) {
            return "Date unavailable";
        }

        const date = new Date(dateString + "T00:00:00");

        if (isNaN(date.getTime())) {
            return dateString;
        }

        return date.toLocaleDateString("en-IN");

    }


    function formatAmount(amount) {

        return "₹" + Number(amount || 0).toFixed(2);

    }


    // ==========================================
    // 4. UPDATE SUMMARY CARDS
    // ==========================================

    function updateSummary(sales, expenses) {

        const today = getLocalDateKey(new Date());

        const now = new Date();

        const currentMonth =
            now.getFullYear() + "-" +
            String(now.getMonth() + 1).padStart(2, "0");

        const todaySales = sales.filter(function (sale) {

            return getRecordDate(sale) === today;

        });

        const todayExpenses = expenses.filter(function (expense) {

            return getRecordDate(expense) === today;

        });

        const monthlySales = sales.filter(function (sale) {

            return getRecordDate(sale).slice(0, 7) === currentMonth;

        });

        const monthlyExpenses = expenses.filter(function (expense) {

            return getRecordDate(expense).slice(0, 7) === currentMonth;

        });

        const todaySalesTotal = todaySales.reduce(function (sum, sale) {

            return sum + Number(sale.total || 0);

        }, 0);

        const todayExpenseTotal = todayExpenses.reduce(function (sum, expense) {

            return sum + Number(expense.amount || 0);

        }, 0);

        const monthlySalesTotal = monthlySales.reduce(function (sum, sale) {

            return sum + Number(sale.total || 0);

        }, 0);

        const monthlyExpenseTotal = monthlyExpenses.reduce(function (sum, expense) {

            return sum + Number(expense.amount || 0);

        }, 0);

        document.getElementById("reportTodaySales").textContent =
            formatAmount(todaySalesTotal);

        document.getElementById("reportTodayExpenses").textContent =
            formatAmount(todayExpenseTotal);

        document.getElementById("reportMonthlySales").textContent =
            formatAmount(monthlySalesTotal);

        document.getElementById("reportMonthlyExpenses").textContent =
            formatAmount(monthlyExpenseTotal);

        const balance = todaySalesTotal - todayExpenseTotal;

        const balanceElement =
            document.getElementById("reportTodayBalance");

        balanceElement.textContent = formatAmount(balance);

        balanceElement.className =
            balance >= 0 ? "report-positive" : "report-negative";

    }


    // ==========================================
    // 5. COMBINE SALES AND EXPENSE RECORDS
    // ==========================================

    function getAllTransactions(sales, expenses) {

        const transactions = [];

        sales.forEach(function (sale) {

            transactions.push({

                date: getRecordDate(sale),

                type: "Sale",

                description: sale.productName || "Product Sale",

                category: "Sales",

                amount: Number(sale.total || 0)

            });

        });


        expenses.forEach(function (expense) {

            transactions.push({

                date: getRecordDate(expense),

                type: "Expense",

                description: expense.name || "Business Expense",

                category: expense.category || "Other",

                amount: Number(expense.amount || 0)

            });

        });


        transactions.sort(function (a, b) {

            return b.date.localeCompare(a.date);

        });

        return transactions;

    }


    // ==========================================
    // 6. DISPLAY TRANSACTIONS IN TABLE
    // ==========================================

    let filteredTransactions = [];

    function displayTransactions(transactions) {

        const tableBody =
            document.getElementById("reportTableBody");

        const recordCount =
            document.getElementById("reportRecordCount");

        tableBody.innerHTML = "";

        recordCount.textContent =
            transactions.length + " Records";

        if (transactions.length === 0) {

            const row = document.createElement("tr");

            const cell = document.createElement("td");

            cell.colSpan = 5;

            cell.className = "text-center text-muted";

            cell.textContent = "No transactions found.";

            row.appendChild(cell);

            tableBody.appendChild(row);

            return;

        }


        transactions.forEach(function (transaction) {

            const row = document.createElement("tr");

            const values = [
                formatDate(transaction.date),
                transaction.type,
                transaction.description,
                transaction.category,
                formatAmount(transaction.amount)
            ];

            values.forEach(function (value, index) {

                const cell = document.createElement("td");

                cell.textContent = value;

                if (index === 1) {

                    cell.className =
                        transaction.type === "Sale"
                            ? "text-success fw-semibold"
                            : "text-danger fw-semibold";

                }

                row.appendChild(cell);

            });

            tableBody.appendChild(row);

        });

    }


    // ==========================================
    // 7. GENERATE FILTERED REPORT
    // ==========================================

    function generateReport() {

        const sales = getSales();

        const expenses = getExpenses();

        const allTransactions =
            getAllTransactions(sales, expenses);

        const reportType =
            document.getElementById("reportType").value;

        const startDate =
            document.getElementById("reportStartDate").value;

        const endDate =
            document.getElementById("reportEndDate").value;

        const message =
            document.getElementById("reportMessage");

        if (startDate && endDate && startDate > endDate) {

            message.textContent =
                "Start date cannot be later than end date.";

            message.className = "small mt-3 text-danger";

            return;

        }

        filteredTransactions = allTransactions.filter(function (item) {

            const matchesType =
                reportType === "all" ||
                (reportType === "sales" && item.type === "Sale") ||
                (reportType === "expenses" && item.type === "Expense");

            const matchesStart =
                !startDate || item.date >= startDate;

            const matchesEnd =
                !endDate || item.date <= endDate;

            return matchesType && matchesStart && matchesEnd;

        });

        displayTransactions(filteredTransactions);

        message.textContent =
            "Report generated successfully.";

        message.className = "small mt-3 text-success";

    }


    // ==========================================
    // 8. QUICK DATE FILTER
    // ==========================================

    function applyQuickFilter(period) {

        const today = new Date();

        const todayKey = getLocalDateKey(today);

        const startInput =
            document.getElementById("reportStartDate");

        const endInput =
            document.getElementById("reportEndDate");

        if (period === "today") {

            startInput.value = todayKey;

            endInput.value = todayKey;

        }

        else if (period === "week") {

            const start = new Date(today);

            start.setDate(today.getDate() - 6);

            startInput.value = getLocalDateKey(start);

            endInput.value = todayKey;

        }

        else if (period === "month") {

            const start = new Date(
                today.getFullYear(),
                today.getMonth(),
                1
            );

            startInput.value = getLocalDateKey(start);

            endInput.value = todayKey;

        }

        generateReport();

    }


    // ==========================================
    // 9. DOWNLOAD REPORT AS CSV
    // ==========================================

    function downloadCSV() {

        if (filteredTransactions.length === 0) {

            alert("No report data available to download.");

            return;

        }

        const headings = [
            "Date",
            "Transaction Type",
            "Description",
            "Category",
            "Amount"
        ];

        const rows = filteredTransactions.map(function (item) {

            return [
                item.date,
                item.type,
                item.description,
                item.category,
                item.amount
            ];

        });

        function escapeCSV(value) {

            return '"' +
                String(value ?? "").replace(/"/g, '""') +
                '"';

        }

        const csvContent = [
            headings,
            ...rows
        ].map(function (row) {

            return row.map(escapeCSV).join(",");

        }).join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "dukaan-saathi-report.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(url);

    }


    // ==========================================
    // 10. RESET FILTERS
    // ==========================================

    function resetFilters() {

        document.getElementById("reportType").value = "all";

        document.getElementById("reportStartDate").value = "";

        document.getElementById("reportEndDate").value = "";

        document.getElementById("reportPeriod").value = "";

        document.getElementById("reportMessage").textContent = "";

        generateReport();

    }


    // ==========================================
    // 11. DISPLAY CURRENT DATE
    // ==========================================

    document.getElementById("reportCurrentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });


    // ==========================================
    // 12. BUTTON EVENTS
    // ==========================================

    document.getElementById("generateReportBtn")
        .addEventListener("click", generateReport);

    document.getElementById("downloadReportBtn")
        .addEventListener("click", downloadCSV);

    document.getElementById("resetReportBtn")
        .addEventListener("click", resetFilters);

    document.getElementById("reportPeriod")
        .addEventListener("change", function () {

            if (this.value) {

                applyQuickFilter(this.value);

            }

        });


    // ==========================================
    // 13. INITIAL REPORT LOAD
    // ==========================================

    updateSummary(getSales(), getExpenses());

    generateReport();


    // ==========================================
    // 14. REFRESH WHEN OTHER TABS CHANGE DATA
    // ==========================================

    window.addEventListener("storage", function (event) {

        if (
            event.key === "dukaanSales" ||
            event.key === "dukaanExpenses"
        ) {

            updateSummary(getSales(), getExpenses());

            generateReport();

        }

    });

});
