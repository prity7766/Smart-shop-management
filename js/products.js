
console.log("Inventory JavaScript Loaded!");

const form = document.getElementById("productForm");
const table = document.getElementById("productTableBody");

let products = JSON.parse(
    localStorage.getItem("dukaanProducts") || "[]"
);

function displayProducts() {
    table.innerHTML = "";

    products.forEach((product, index) => {
        const row = document.createElement("tr");

        const status = product.quantity <= product.lowStockLimit
            ? '<span class="badge bg-danger">Low Stock</span>'
            : '<span class="badge bg-success">Available</span>';

        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>₹${product.price.toFixed(2)}</td>
            <td>${product.quantity}</td>
            <td>${status}</td>
            <td>
                <button class="btn btn-danger btn-sm"
                    onclick="deleteProduct(${index})">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });

    document.getElementById("totalProducts").textContent =
        products.length;

    document.getElementById("totalQuantity").textContent =
        products.reduce((sum, p) => sum + p.quantity, 0);

    document.getElementById("totalValue").textContent =
        "₹" + products.reduce(
            (sum, p) => sum + p.price * p.quantity, 0
        ).toFixed(2);

    document.getElementById("emptyMessage").hidden =
        products.length > 0;
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    console.log("Add Product button clicked!");

    const product = {
        name: document.getElementById("productName").value.trim(),
        category: document.getElementById("productCategory").value,
        price: Number(document.getElementById("productPrice").value),
        quantity: Number(document.getElementById("productQuantity").value),
        lowStockLimit: Number(document.getElementById("lowStockLimit").value)
    };

    if (
        !product.name ||
        !product.category ||
        !Number.isFinite(product.price) ||
        product.price <= 0 ||
        !Number.isInteger(product.quantity) ||
        product.quantity < 0 ||
        !Number.isInteger(product.lowStockLimit) ||
        product.lowStockLimit < 0
    ) {
        alert("Please enter valid product details.");
        return;
    }

    products.push(product);

    localStorage.setItem(
        "dukaanProducts",
        JSON.stringify(products)
    );

    form.reset();
    document.getElementById("lowStockLimit").value = 5;

    displayProducts();

    alert("Product added successfully!");
});

function deleteProduct(index) {
    products.splice(index, 1);

    localStorage.setItem(
        "dukaanProducts",
        JSON.stringify(products)
    );

    displayProducts();
}

displayProducts();
