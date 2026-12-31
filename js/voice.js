
document.addEventListener("DOMContentLoaded", function () {

    console.log("Voice Assistant JS Loaded Successfully");

    const startVoiceBtn = document.getElementById("startVoiceBtn");
    const voiceLanguage = document.getElementById("voiceLanguage");
    const voiceStatus = document.getElementById("voiceStatus");
    const voiceTranscript = document.getElementById("voiceTranscript");
    const voiceMessage = document.getElementById("voiceMessage");
    const manualCommand = document.getElementById("manualCommand");
    const processTextBtn = document.getElementById("processTextBtn");

    const commandPreview = document.getElementById("commandPreview");
    const previewText = document.getElementById("previewText");
    const confirmCommandBtn = document.getElementById("confirmCommandBtn");
    const cancelCommandBtn = document.getElementById("cancelCommandBtn");
    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    let recognition = null;
    let pendingCommand = null;

    if (sidebar && sidebarToggle) {
        sidebarToggle.addEventListener("click", function () {
            sidebar.classList.toggle("sidebar-open");
            sidebarToggle.setAttribute(
                "aria-label",
                sidebar.classList.contains("sidebar-open") ? "Close menu" : "Open menu"
            );
        });

        document.querySelectorAll(".sidebar-link").forEach(function (link) {
            link.addEventListener("click", function () {
                sidebar.classList.remove("sidebar-open");
            });
        });
    }

    document.querySelectorAll(".voice-example").forEach(function (example) {
        example.setAttribute("role", "button");
        example.setAttribute("tabindex", "0");

        const runExample = function () {
            const text = example.textContent.trim();
            manualCommand.value = text;
            voiceTranscript.textContent = text;
            processCommand(text);
        };

        example.addEventListener("click", runExample);
        example.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                runExample();
            }
        });
    });

    // --------------------------------
    // LOCAL STORAGE FUNCTIONS
    // --------------------------------

    function getProducts() {
        return JSON.parse(localStorage.getItem("dukaanProducts") || "[]");
    }

    function getSales() {
        return JSON.parse(localStorage.getItem("dukaanSales") || "[]");
    }

    function getExpenses() {
        return JSON.parse(localStorage.getItem("dukaanExpenses") || "[]");
    }

    function saveProducts(products) {
        localStorage.setItem("dukaanProducts", JSON.stringify(products));
    }

    function saveSales(sales) {
        localStorage.setItem("dukaanSales", JSON.stringify(sales));
    }

    function saveExpenses(expenses) {
        localStorage.setItem("dukaanExpenses", JSON.stringify(expenses));
    }

    // --------------------------------
    // MESSAGE FUNCTION
    // --------------------------------

    function showMessage(message, type = "info") {
        voiceMessage.className = "mt-3 alert alert-" + type;
        voiceMessage.textContent = message;
    }

    // --------------------------------
    // TEXT NORMALIZATION
    // --------------------------------

    function normalizeText(text) {
        return text
            .toLowerCase()
            .replace(/[.,!?]/g, "")
            .trim();
    }

    // --------------------------------
    // VOICE SPEAKING FUNCTION
    // --------------------------------

    function speak(message) {
        if (!("speechSynthesis" in window)) {
            return;
        }

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(message);

        speech.lang = voiceLanguage.value;
        speech.rate = 0.9;

        window.speechSynthesis.speak(speech);
    }

    // --------------------------------
    // START VOICE RECOGNITION
    // --------------------------------

    if (!SpeechRecognition) {

        startVoiceBtn.disabled = true;

        voiceStatus.textContent =
            "Voice recognition is not supported in this browser.";

    } else {

        recognition = new SpeechRecognition();

        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = voiceLanguage.value;

        recognition.onstart = function () {

            voiceStatus.textContent = "Listening... Speak now";

            startVoiceBtn.classList.add("listening");

            voiceTranscript.textContent = "Listening...";

        };

        recognition.onresult = function (event) {

            const transcript =
                event.results[0][0].transcript;

            voiceTranscript.textContent = transcript;

            manualCommand.value = transcript;

            processCommand(transcript);

        };

        recognition.onerror = function (event) {

            voiceStatus.textContent =
                "Voice error: " + event.error;

            startVoiceBtn.classList.remove("listening");

            showMessage(
                "Please try again or type your command.",
                "warning"
            );

        };

        recognition.onend = function () {

            startVoiceBtn.classList.remove("listening");

            if (voiceStatus.textContent === "Listening... Speak now") {
                voiceStatus.textContent = "Ready to listen";
            }

        };

    }

    startVoiceBtn.addEventListener("click", function () {

        if (!recognition) {
            showMessage(
                "Your browser does not support voice recognition. Try a supported version of Chrome.",
                "danger"
            );
            return;
        }

        recognition.lang = voiceLanguage.value;

        try {
            recognition.start();
        } catch (error) {
            showMessage(
                "Microphone is already active. Please wait.",
                "warning"
            );
        }

    });

    voiceLanguage.addEventListener("change", function () {

        if (recognition) {
            recognition.lang = voiceLanguage.value;
        }

    });

    // --------------------------------
    // PROCESS TYPED COMMAND
    // --------------------------------

    processTextBtn.addEventListener("click", function () {

        processCommand(manualCommand.value);

    });

    manualCommand.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            processCommand(manualCommand.value);
        }

    });

    // --------------------------------
    // COMMAND PROCESSING
    // --------------------------------

    function processCommand(command) {

        if (!command.trim()) {
            showMessage("Please speak or type a command.", "warning");
            return;
        }

        const text = normalizeText(command);

        pendingCommand = null;
        commandPreview.classList.add("d-none");

        voiceStatus.textContent = "Command received";

        // STOCK CHECK

        if (
            text.includes("stock") ||
            text.includes("available") ||
            text.includes("inventory") ||
            text.includes("कितना") ||
            text.includes("स्टॉक")
        ) {

            checkStock(text);
            return;

        }

        // TODAY'S SALES

        if (
            text.includes("today") ||
            text.includes("आज") ||
            text.includes("sales report")
        ) {

            checkTodaySales();
            return;

        }

        // EXPENSE COMMAND

        if (
            text.includes("spent") ||
            text.includes("expense") ||
            text.includes("खर्च") ||
            text.includes("खर्चे")
        ) {

            prepareExpense(text);
            return;

        }

        // SALES COMMAND

        if (
            text.includes("sold") ||
            text.includes("sale") ||
            text.includes("बेचे") ||
            text.includes("बेचा")
        ) {

            prepareSale(text);
            return;

        }

        showMessage(
            "Sorry, I could not understand that command. Please try one of the examples.",
            "warning"
        );

    }

    // --------------------------------
    // FIND PRODUCT
    // --------------------------------

    function findProduct(text) {

        const products = getProducts();

        return products.find(function (product) {

            return product.name &&
                text.includes(normalizeText(product.name));

        });

    }

    // --------------------------------
    // CHECK STOCK
    // --------------------------------

    function checkStock(text) {

        const product = findProduct(text);

        if (!product) {

            showMessage(
                "Product not found. Please use the exact product name.",
                "warning"
            );

            return;

        }

        const message =
            product.name + " has " +
            product.quantity + " units available.";

        showMessage(message, "success");

        speak(message);

    }

    // --------------------------------
    // CHECK TODAY'S SALES
    // --------------------------------

    function checkTodaySales() {

        const today = new Date().toDateString();

        const sales = getSales();

        const todaySales = sales.filter(function (sale) {

            return sale.date &&
                new Date(sale.date).toDateString() === today;

        });

        const total = todaySales.reduce(function (sum, sale) {

            return sum + Number(sale.total || 0);

        }, 0);

        const message =
            "Today's total sales are " +
            total.toFixed(2) + " rupees.";

        showMessage(message, "success");

        speak(message);

    }

    // --------------------------------
    // PREPARE SALE
    // --------------------------------

    function prepareSale(text) {

        const product = findProduct(text);

        if (!product) {

            showMessage(
                "Product not found. Please speak the exact product name.",
                "warning"
            );

            return;

        }

        // Supports examples like:
        // I sold 5 biscuits
        // Maine 5 biscuits beche

        const quantityMatch = text.match(/\d+/);

        if (!quantityMatch) {

            showMessage(
                "Please mention the quantity. Example: I sold 5 biscuits.",
                "warning"
            );

            return;

        }

        const quantity = Number(quantityMatch[0]);

        if (quantity <= 0 || !Number.isInteger(quantity)) {

            showMessage("Please enter a valid whole quantity.", "warning");

            return;

        }

        if (quantity > Number(product.quantity)) {

            showMessage(
                "Insufficient stock. Available stock: " + product.quantity,
                "danger"
            );

            return;

        }

        const price = Number(product.price);

        if (!Number.isFinite(price) || price < 0) {

            showMessage("This product has an invalid price.", "danger");

            return;

        }

        pendingCommand = {
            type: "sale",
            productName: product.name,
            quantity: quantity,
            price: price,
            total: quantity * price
        };

        previewText.textContent =
            "Record sale: " + quantity + " " +
            product.name + " × ₹" + price +
            " = ₹" + (quantity * price).toFixed(2);

        commandPreview.classList.remove("d-none");

        showMessage(
            "Please review your sale before saving.",
            "info"
        );

    }

    // --------------------------------
    // PREPARE EXPENSE
    // --------------------------------

    function prepareExpense(text) {

        const amountMatch = text.match(/\d+(?:\.\d+)?/);

        if (!amountMatch) {

            showMessage(
                "Please mention the expense amount. Example: I spent 200 rupees on transport.",
                "warning"
            );

            return;

        }

        const amount = Number(amountMatch[0]);

        if (!Number.isFinite(amount) || amount <= 0) {

            showMessage("Please enter a valid expense amount.", "warning");

            return;

        }

        const categories = [
            "rent",
            "electricity",
            "transport",
            "salary",
            "stock purchase",
            "maintenance"
        ];

        let category = "Other";

        categories.forEach(function (item) {

            if (text.includes(item)) {
                category = item.charAt(0).toUpperCase() + item.slice(1);
            }

        });

        const hindiCategories = [
            { words: ["किराया"], name: "Rent" },
            { words: ["बिजली"], name: "Electricity" },
            { words: ["यातायात", "ट्रांसपोर्ट"], name: "Transport" },
            { words: ["वेतन", "सैलरी"], name: "Salary" },
            { words: ["मरम्मत"], name: "Maintenance" }
        ];

        hindiCategories.forEach(function (item) {

            if (item.words.some(function (word) {
                return text.includes(word);
            })) {
                category = item.name;
            }

        });

        pendingCommand = {
            type: "expense",
            name: category,
            category: category,
            amount: amount,
            date: getTodayDate(),
            description: "Added using Voice Assistant"
        };

        previewText.textContent =
            "Record expense: " + category +
            " = ₹" + amount.toFixed(2);

        commandPreview.classList.remove("d-none");

        showMessage(
            "Please review your expense before saving.",
            "info"
        );

    }

    // --------------------------------
    // TODAY'S DATE
    // --------------------------------

    function getTodayDate() {

        const now = new Date();

        const year = now.getFullYear();

        const month = String(now.getMonth() + 1).padStart(2, "0");

        const day = String(now.getDate()).padStart(2, "0");

        return year + "-" + month + "-" + day;

    }

    // --------------------------------
    // CONFIRM COMMAND
    // --------------------------------

    confirmCommandBtn.addEventListener("click", function () {

        if (!pendingCommand) {
            return;
        }

        if (pendingCommand.type === "sale") {
            saveVoiceSale(pendingCommand);
        }

        if (pendingCommand.type === "expense") {
            saveVoiceExpense(pendingCommand);
        }

        pendingCommand = null;

        commandPreview.classList.add("d-none");

    });

    // --------------------------------
    // SAVE VOICE SALE
    // --------------------------------

    function saveVoiceSale(command) {

        const products = getProducts();

        const product = products.find(function (item) {

            return item.name === command.productName;

        });

        if (!product) {

            showMessage("Product no longer exists.", "danger");

            return;

        }

        // Check stock again before saving.

        if (Number(product.quantity) < command.quantity) {

            showMessage(
                "Stock has changed. Please check inventory again.",
                "danger"
            );

            return;

        }

        const sales = getSales();

        const sale = {
            productName: product.name,
            quantity: command.quantity,
            price: command.price,
            total: command.total,
            date: new Date().toISOString()
        };

        sales.push(sale);

        product.quantity =
            Number(product.quantity) - command.quantity;

        saveProducts(products);

        saveSales(sales);

        const message =
            "Sale saved successfully. " +
            command.quantity + " " + product.name +
            " sold for " + command.total + " rupees.";

        showMessage(message, "success");

        speak("Sale saved successfully.");

    }

    // --------------------------------
    // SAVE VOICE EXPENSE
    // --------------------------------

    function saveVoiceExpense(command) {

        const expenses = getExpenses();

        const expense = {
            id: Date.now(),
            name: command.name,
            category: command.category,
            amount: command.amount,
            date: command.date,
            description: command.description
        };

        expenses.push(expense);

        saveExpenses(expenses);

        const message =
            "Expense saved successfully. " +
            command.amount + " rupees recorded.";

        showMessage(message, "success");

        speak("Expense saved successfully.");

    }

    // --------------------------------
    // CANCEL COMMAND
    // --------------------------------

    cancelCommandBtn.addEventListener("click", function () {

        pendingCommand = null;

        commandPreview.classList.add("d-none");

        showMessage("Command cancelled. Nothing was saved.", "warning");

    });

});
