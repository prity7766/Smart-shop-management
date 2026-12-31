
document.addEventListener("DOMContentLoaded", function () {

    console.log("Sales Management Loaded!");

    const saleForm = document.getElementById("saleForm");
    const saleProduct = document.getElementById("saleProduct");
    const availableStock = document.getElementById("availableStock");
    const saleQuantity = document.getElementById("saleQuantity");
    const salePrice = document.getElementById("salePrice");
    const saleTotal = document.getElementById("saleTotal");

    const salesTableBody = document.getElementById("salesTableBody");
    const emptySales = document.getElementById("emptySales");

    const todaySales = document.getElementById("todaySales");
    const totalTransactions = document.getElementById("totalTransactions");
    const allTimeSales = document.getElementById("allTimeSales");

    const PRODUCT_KEY = "dukaanProducts";
    const SALES_KEY = "dukaanSales";

    function getProducts() {
        return JSON.parse(localStorage.getItem(PRODUCT_KEY) || "[]");
    }

    function getSales() {
        return JSON.parse(localStorage.getItem(SALES_KEY) || "[]");
    }

    // Load inventory products
    function loadProducts() {
        const products = getProducts();

        saleProduct.innerHTML =
            '<option value="">Choose product</option>';

        products.forEach(function (product, index) {
            const option = document.createElement("option");
            option.value = index;
            option.textContent =
                product.name + " - Stock: " + product.quantity;

            saleProduct.appendChild(option);
        });
    }

    // Show selected product details
    function updateProductDetails() {
        const products = getProducts();
        const index = saleProduct.value;

        if (index === "") {
            availableStock.value = "";
            salePrice.value = "";
            saleTotal.value = "₹0.00";
            return;
        }

        const product = products[Number(index)];

        if (!product) return;

        availableStock.value = product.quantity;
        salePrice.value = product.price;

        calculateTotal();
    }

    // Calculate sale total
    function calculateTotal() {
        const quantity = Number(saleQuantity.value) || 0;
        const price = Number(salePrice.value) || 0;

        saleTotal.value = "₹" + (quantity * price).toFixed(2);
    }

    // SAVE SALE
    saleForm.addEventListener("submit", function (event) {

        event.preventDefault();

        console.log("SAVE SALE BUTTON CLICKED!");

        const products = getProducts();
        const sales = getSales();
        const index = saleProduct.value;

        if (index === "") {
            alert("Please select a product!");
            return;
        }

        const product = products[Number(index)];

        if (!product) {
            alert("Product not found!");
            return;
        }

        const quantity = Number(saleQuantity.value);
        const price = Number(salePrice.value);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            alert("Enter a valid quantity!");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            alert("Enter a valid selling price!");
            return;
        }

        if (quantity > Number(product.quantity)) {
            alert("Not enough stock available!");
            return;
        }

        const total = quantity * price;

        const newSale = {
            productName: product.name,
            quantity: quantity,
            price: price,
            total: total,
            date: new Date().toISOString()
        };

        // Reduce inventory stock
        product.quantity = Number(product.quantity) - quantity;

        // Save inventory and sales
        try {
            localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));

            sales.push(newSale);

            localStorage.setItem(SALES_KEY, JSON.stringify(sales));

        } catch (error) {
            console.error("Saving failed:", error);
            alert("Unable to save sale!");
            return;
        }

        alert("Sale recorded successfully!");

        saleForm.reset();
        availableStock.value = "";
        saleTotal.value = "₹0.00";

        loadProducts();
        displaySales();
        updateSummary();

    });

    // Display sales history
    function displaySales() {
        const sales = getSales();

        salesTableBody.innerHTML = "";

        if (sales.length === 0) {
            emptySales.style.display = "block";
            return;
        }

        emptySales.style.display = "none";

        sales.forEach(function (sale) {

            const row = document.createElement("tr");

            const values = [
                sale.productName,
                sale.quantity,
                "₹" + Number(sale.price).toFixed(2),
                "₹" + Number(sale.total).toFixed(2),
                new Date(sale.date).toLocaleString()
            ];

            values.forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            salesTableBody.appendChild(row);

        });
    }

    // Update sales summary
    function updateSummary() {
        const sales = getSales();

        const today = new Date().toDateString();

        const todaysTotal = sales
            .filter(function (sale) {
                return new Date(sale.date).toDateString() === today;
            })
            .reduce(function (sum, sale) {
                return sum + Number(sale.total);
            }, 0);

        const total = sales.reduce(function (sum, sale) {
            return sum + Number(sale.total);
        }, 0);

        todaySales.textContent = "₹" + todaysTotal.toFixed(2);
        totalTransactions.textContent = sales.length;
        allTimeSales.textContent = "₹" + total.toFixed(2);
    }

    // Event listeners
    saleProduct.addEventListener("change", updateProductDetails);
    saleQuantity.addEventListener("input", calculateTotal);
    salePrice.addEventListener("input", calculateTotal);

    // Initial display
    loadProducts();
    displaySales();
    updateSummary();

    console.log("Sales History initialized!");

});
