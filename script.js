
/* ============================================
   SECURE BANK - COMPLETE WORKING JAVASCRIPT
   Matches the supplied index.html
============================================ */

"use strict";

// STORAGE
const USERS_KEY = "secureBankUsers";
const SESSION_KEY = "secureBankCurrentUser";

// SESSION SETTINGS
const SESSION_TIME = 2 * 60 * 1000;
const TIMEOUT_WARNING = 5000;

let currentUser = null;
let sessionTimer = null;
let logoutTimer = null;
let notificationTimer = null;


// ============================================
// 1. BASIC HELPERS
// ============================================

const $ = (id) => document.getElementById(id);

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function saveSession() {
    if (currentUser) {
        localStorage.setItem(
            SESSION_KEY,
            JSON.stringify({ account: currentUser.account })
        );
    }
}

function formatMoney(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function generateUserId() {
    return "SB" + Date.now().toString().slice(-8);
}

function generateTransactionId() {
    return "TXN" + Date.now() + Math.floor(Math.random() * 1000);
}

function hideAllPages() {
    ["homePage", "loginPage", "registerPage", "dashboardPage"]
        .forEach(id => {
            const page = $(id);
            if (page) page.classList.add("hidden");
        });
}


// ============================================
// 2. NOTIFICATION
// ============================================

function showMessage(message, type = "success") {

    const notification = $("notification");
    const messageElement = $("notificationMessage");

    if (!notification || !messageElement) {
        alert(message);
        return;
    }

    clearTimeout(notificationTimer);

    messageElement.textContent = message;

    notification.classList.remove("hidden");

    notification.style.background =
        type === "error" ? "#DC2626" : "#0B2D5C";

    notificationTimer = setTimeout(() => {
        notification.classList.add("hidden");
    }, 3000);
}

if ($("closeNotification")) {
    $("closeNotification").addEventListener("click", () => {
        $("notification").classList.add("hidden");
    });
}


// ============================================
// 3. PAGE NAVIGATION
// ============================================

function showHome() {
    hideAllPages();
    $("homePage").classList.remove("hidden");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showLogin() {
    hideAllPages();
    $("loginPage").classList.remove("hidden");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showRegister() {
    hideAllPages();
    $("registerPage").classList.remove("hidden");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showDashboard() {

    if (!currentUser) {
        showLogin();
        return;
    }

    hideAllPages();
    $("dashboardPage").classList.remove("hidden");

    showSection("dashboardSection");

    updateDashboard();

    window.scrollTo({ top: 0, behavior: "smooth" });
}


// ============================================
// 4. DASHBOARD SECTION NAVIGATION
// ============================================

function showSection(sectionId) {

    if (!currentUser) {
        showLogin();
        return;
    }

    document.querySelectorAll(".dashboard-section")
        .forEach(section => {
            section.classList.add("hidden");
            section.classList.remove("active");
        });

    const section = $(sectionId);

    if (section) {
        section.classList.remove("hidden");
        section.classList.add("active");
    }

    document.querySelectorAll(".sidebar-link[data-section]")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.section === sectionId
            );
        });

    if (sectionId === "balanceSection") {
        updateBalancePage();
    }

    if (sectionId === "transactionsSection") {
        displayTransactions();
    }

    if (sectionId === "profileSection") {
        displayProfile();
    }

    const sidebar = $("sidebar");
    if (sidebar) sidebar.classList.remove("open");
}


// ============================================
// 5. SIDEBAR BUTTONS
// ============================================

document.querySelectorAll("[data-section]").forEach(button => {

    button.addEventListener("click", () => {

        showSection(button.dataset.section);

    });

});


// ============================================
// 6. SIGNUP / REGISTRATION
// ============================================

const registerForm = $("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = $("registerName").value.trim();
        const cnic = $("registerCnic").value.trim().replace(/-/g, "");
        const account = $("registerAccount").value.trim();
        const pin = $("registerPin").value.trim();
        const confirmPin = $("confirmPin").value.trim();

        const error = $("registerError");

        error.textContent = "";

        if (!name || !cnic || !account || !pin || !confirmPin) {
            error.textContent = "Please fill in all fields.";
            return;
        }

        if (!/^\d{5}$/.test(pin)) {
            error.textContent = "PIN must contain exactly 5 digits.";
            return;
        }

        if (pin !== confirmPin) {
            error.textContent = "PIN and Confirm PIN do not match.";
            return;
        }

        if (!/^\d{13}$/.test(cnic.replace(/-/g, ""))) {
            error.textContent = "Please enter a valid 13-digit CNIC.";
            return;
        }

        const users = getUsers();

        if (users.some(user => user.account === account)) {
            error.textContent = "This account number is already registered.";
            return;
        }

        if (users.some(user => user.cnic === cnic)) {
            error.textContent = "This CNIC is already registered.";
            return;
        }

        const newUser = {

            id: generateUserId(),

            name: name,

            cnic: cnic,

            account: account,

            pin: pin,

            balance: 150000,

            transactions: [],

            createdAt: new Date().toLocaleString()

        };

        users.push(newUser);

        saveUsers(users);

        registerForm.reset();

        showLogin();

        $("loginAccount").value = account;

        showMessage("Account created successfully! Please login.");

    });

}


// ============================================
// 7. LOGIN
// ============================================

const loginForm = $("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const account = $("loginAccount").value.trim();
        const pin = $("loginPin").value.trim();

        const error = $("loginError");

        error.textContent = "";

        const users = getUsers();

        const user = users.find(user =>
            user.account === account && user.pin === pin
        );

        if (!user) {

            error.textContent =
                "Invalid account number or PIN. Please try again.";

            return;
        }

        currentUser = user;

        saveSession();

        loginForm.reset();

        showDashboard();

        startSessionTimer();

        showMessage("Login successful! Welcome, " + user.name + ".");

    });

}


// ============================================
// 8. SAVE CURRENT USER
// ============================================

function saveUpdatedUser() {

    if (!currentUser) return;

    const users = getUsers();

    const index = users.findIndex(user =>
        user.account === currentUser.account
    );

    if (index !== -1) {
        users[index] = currentUser;
        saveUsers(users);
    }

    saveSession();

    updateDashboard();
}


// ============================================
// 9. DASHBOARD INFORMATION
// ============================================

function updateDashboard() {

    if (!currentUser) return;

    if ($("welcomeUserName")) {
        $("welcomeUserName").textContent = currentUser.name;
    }

    if ($("topbarUserName")) {
        $("topbarUserName").textContent = currentUser.name;
    }

    if ($("dashboardUserId")) {
        $("dashboardUserId").textContent = currentUser.id;
    }

    if ($("dashboardBalance")) {
        $("dashboardBalance").textContent =
            formatMoney(currentUser.balance);
    }

    updateBalancePage();

    displayTransactions();

}


// ============================================
// 10. VIEW BALANCE
// ============================================

function updateBalancePage() {

    if (!currentUser) return;

    const balance = formatMoney(currentUser.balance);

    if ($("balancePageAmount")) {
        $("balancePageAmount").textContent = balance;
    }

    if ($("balanceName")) {
        $("balanceName").textContent = currentUser.name;
    }

    if ($("balanceUserId")) {
        $("balanceUserId").textContent = currentUser.id;
    }

    if ($("balanceAccount")) {
        $("balanceAccount").textContent = currentUser.account;
    }

    if ($("balanceCnic")) {
        $("balanceCnic").textContent = currentUser.cnic;
    }

}


// ============================================
// 11. ADD TRANSACTION
// ============================================

function addTransaction(type, amount, description) {

    const transaction = {

        id: generateTransactionId(),

        type: type,

        amount: Number(amount),

        details: description,

        date: new Date().toLocaleString(),

        status: "Success"

    };

    currentUser.transactions.unshift(transaction);

    saveUpdatedUser();

}


// ============================================
// 12. DISPLAY TRANSACTIONS
// ============================================

function displayTransactions() {

    if (!currentUser) return;

    const allBody = $("allTransactionsBody");
    const recentBody = $("recentTransactionsBody");

    const transactions = currentUser.transactions || [];

    if (allBody) {

        allBody.innerHTML = "";

        if (transactions.length === 0) {

            allBody.innerHTML =
                '<tr><td colspan="5">No transactions available.</td></tr>';

        } else {

            transactions.forEach(transaction => {

                const row = document.createElement("tr");

                const values = [
                    transaction.id,
                    transaction.date,
                    transaction.details,
                    formatMoney(Math.abs(transaction.amount)),
                    transaction.status
                ];

                values.forEach((value, index) => {

                    const cell = document.createElement("td");

                    cell.textContent = value;

                    if (index === 3) {
                        cell.className =
                            transaction.amount < 0
                                ? "amount-debit"
                                : "amount-credit";
                    }

                    if (index === 4) {
                        cell.className = "status-success";
                    }

                    row.appendChild(cell);

                });

                allBody.appendChild(row);

            });

        }

    }

    if (recentBody) {

        recentBody.innerHTML = "";

        const recent = transactions.slice(0, 5);

        if (recent.length === 0) {

            recentBody.innerHTML =
                '<tr><td colspan="4">No transactions available.</td></tr>';

        } else {

            recent.forEach(transaction => {

                const row = document.createElement("tr");

                const values = [
                    transaction.date,
                    transaction.type,
                    (transaction.amount < 0 ? "- " : "+ ") +
                        formatMoney(Math.abs(transaction.amount)),
                    transaction.status
                ];

                values.forEach((value, index) => {

                    const cell = document.createElement("td");

                    cell.textContent = value;

                    if (index === 2) {
                        cell.className =
                            transaction.amount < 0
                                ? "amount-debit"
                                : "amount-credit";
                    }

                    row.appendChild(cell);

                });

                recentBody.appendChild(row);

            });

        }

    }

}


// ============================================
// 13. PROFILE
// ============================================

function displayProfile() {

    if (!currentUser) return;

    const fields = {

        profileName: currentUser.name,

        profileFullName: currentUser.name,

        profileUserId: currentUser.id,

        profileCnic: currentUser.cnic,

        profileAccount: currentUser.account

    };

    Object.entries(fields).forEach(([id, value]) => {

        if ($(id)) $(id).textContent = value;

    });

}


// ============================================
// 14. MONEY TRANSFER
// ============================================

const transferForm = $("transferForm");

if (transferForm) {

    transferForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!currentUser) return;

        const recipientAccount =
            $("recipientAccount").value.trim();

        const amount = Number($("transferAmount").value);

        const remarks = $("transferRemarks").value.trim();

        const error = $("transferError");

        error.textContent = "";

        if (!recipientAccount || !Number.isFinite(amount) || amount <= 0) {
            error.textContent = "Enter valid transfer details.";
            return;
        }

        if (recipientAccount === currentUser.account) {
            error.textContent = "You cannot transfer to your own account.";
            return;
        }

        if (amount > currentUser.balance) {
            error.textContent = "Insufficient account balance.";
            return;
        }

        const users = getUsers();

        const receiver = users.find(user =>
            user.account === recipientAccount
        );

        if (!receiver) {
            error.textContent = "Recipient account was not found.";
            return;
        }

        currentUser.balance -= amount;

        receiver.balance += amount;

        currentUser.transactions.unshift({

            id: generateTransactionId(),

            type: "Money Transfer",

            amount: -amount,

            details: "Transfer to " + recipientAccount +
                (remarks ? " - " + remarks : ""),

            date: new Date().toLocaleString(),

            status: "Success"

        });

        receiver.transactions.unshift({

            id: generateTransactionId(),

            type: "Money Received",

            amount: amount,

            details: "Received from " + currentUser.account,

            date: new Date().toLocaleString(),

            status: "Success"

        });

        const updatedUsers = users.map(user => {

            if (user.account === currentUser.account) {
                return currentUser;
            }

            if (user.account === receiver.account) {
                return receiver;
            }

            return user;

        });

        saveUsers(updatedUsers);

        saveSession();

        transferForm.reset();

        updateDashboard();

        showSection("dashboardSection");

        showMessage("Money transferred successfully!");

    });

}


// ============================================
// 15. WATER BILL PAYMENT
// ============================================

const waterForm = $("waterForm");

if (waterForm) {

    waterForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!currentUser) return;

        const reference = $("waterReference").value.trim();

        const amount = Number($("waterAmount").value);

        const error = $("waterError");

        error.textContent = "";

        if (!reference || !Number.isFinite(amount) || amount <= 0) {
            error.textContent = "Enter valid water bill details.";
            return;
        }

        if (amount > currentUser.balance) {
            error.textContent = "Insufficient balance.";
            return;
        }

        currentUser.balance -= amount;

        addTransaction(
            "Water Bill",
            -amount,
            "Water Bill Reference: " + reference
        );

        waterForm.reset();

        showSection("dashboardSection");

        showMessage("Water bill paid successfully!");

    });

}


// ============================================
// 16. GAS BILL PAYMENT
// ============================================

const gasForm = $("gasForm");

if (gasForm) {

    gasForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!currentUser) return;

        const reference = $("gasReference").value.trim();

        const amount = Number($("gasAmount").value);

        const error = $("gasError");

        error.textContent = "";

        if (!reference || !Number.isFinite(amount) || amount <= 0) {
            error.textContent = "Enter valid gas bill details.";
            return;
        }

        if (amount > currentUser.balance) {
            error.textContent = "Insufficient balance.";
            return;
        }

        currentUser.balance -= amount;

        addTransaction(
            "Gas Bill",
            -amount,
            "Gas Bill Reference: " + reference
        );

        gasForm.reset();

        showSection("dashboardSection");

        showMessage("Gas bill paid successfully!");

    });

}


// ============================================
// 17. LOGOUT MODAL
// ============================================

function showLogoutModal() {

    if (!currentUser) return;

    const modal = $("logoutModal");

    if (modal) {
        modal.classList.remove("hidden");
    }

}

function closeLogoutModal() {

    const modal = $("logoutModal");

    if (modal) {
        modal.classList.add("hidden");
    }

}


// ============================================
// 18. LOGOUT
// ============================================

function logoutUser() {

    clearTimeout(sessionTimer);
    clearTimeout(logoutTimer);

    closeLogoutModal();

    const timeoutModal = $("timeoutModal");

    if (timeoutModal) {
        timeoutModal.classList.add("hidden");
    }

    currentUser = null;

    localStorage.removeItem(SESSION_KEY);

    showHome();

    showMessage("You have successfully logged out.");

}

function logout() {
    logoutUser();
}


// ============================================
// 19. AUTOMATIC SESSION TIMEOUT
// ============================================

function startSessionTimer() {

    clearTimeout(sessionTimer);
    clearTimeout(logoutTimer);

    if (!currentUser) return;

    sessionTimer = setTimeout(() => {

        const modal = $("timeoutModal");

        if (modal) {
            modal.classList.remove("hidden");
        }

        logoutTimer = setTimeout(() => {

            logoutUser();

            showMessage("Your session expired due to inactivity.");

        }, TIMEOUT_WARNING);

    }, SESSION_TIME);

}

function resetSessionTimer() {

    if (currentUser) {
        startSessionTimer();
    }

}

[
    "click",
    "mousemove",
    "keydown",
    "scroll",
    "touchstart"
].forEach(eventName => {

    document.addEventListener(eventName, resetSessionTimer);

});


// ============================================
// 20. PASSWORD SHOW / HIDE
// ============================================

document.querySelectorAll(".password-toggle").forEach(button => {

    button.addEventListener("click", function() {

        const input = $(this.dataset.target);

        if (!input) return;

        if (input.type === "password") {

            input.type = "text";

            this.textContent = "Hide";

        } else {

            input.type = "password";

            this.textContent = "Show";

        }

    });

});


// ============================================
// 21. MOBILE NAVIGATION
// ============================================

if ($("menuToggle")) {

    $("menuToggle").addEventListener("click", () => {

        $("mainNav").classList.toggle("show");

    });

}

document.querySelectorAll(".main-nav .nav-link").forEach(link => {

    link.addEventListener("click", () => {

        $("mainNav").classList.remove("show");

    });

});


// ============================================
// 22. MOBILE DASHBOARD SIDEBAR
// ============================================

if ($("sidebarToggle")) {

    $("sidebarToggle").addEventListener("click", () => {

        $("sidebar").classList.toggle("open");

    });

}


// ============================================
// 23. DASHBOARD SEARCH
// ============================================

if ($("dashboardSearch")) {

    $("dashboardSearch").addEventListener("input", function() {

        const query = this.value.toLowerCase().trim();

        if (!query) return;

        const sections = [

            ["dashboard", "dashboardSection"],

            ["balance", "balanceSection"],

            ["transfer", "transferSection"],

            ["water", "waterSection"],

            ["gas", "gasSection"],

            ["transaction", "transactionsSection"],

            ["profile", "profileSection"],

            ["setting", "settingsSection"]

        ];

        const match = sections.find(item =>
            item[0].includes(query)
        );

        if (match) {
            showSection(match[1]);
        }

    });

}


// ============================================
// 24. CONTACT FORM
// ============================================

const contactForm = $("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = $("contactName").value.trim();

        const email = $("contactEmail").value.trim();

        const message = $("contactMessage").value.trim();

        if (!name || !email || !message) {
            showMessage("Please complete all contact fields.", "error");
            return;
        }

        contactForm.reset();

        showMessage("Demo only: your message was not sent or stored.", "error");

    });

}


// ============================================
// 25. CHECK SAVED SESSION ON PAGE LOAD
// ============================================

function initializeWebsite() {

    const savedSession = localStorage.getItem(SESSION_KEY);

    if (savedSession) {

        try {

            const session = JSON.parse(savedSession);

            const users = getUsers();

            const user = users.find(item =>
                item.account === session.account
            );

            if (user) {

                currentUser = user;

                showDashboard();

                startSessionTimer();

                return;

            }

        } catch (error) {

            console.error("Session recovery failed:", error);

        }

    }

    currentUser = null;

    showHome();

}


// ============================================
// 26. INITIALIZE
// ============================================

initializeWebsite();

console.log("Secure Bank JavaScript loaded successfully.");
