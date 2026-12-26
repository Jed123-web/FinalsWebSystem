/* Prestige Apparel – Login (vanilla JS, LocalStorage)
   Shared keys:
   - pa_users   : array of { id, name, email, passwordHash, role, joined, status }
   - pa_session : { id, name, email, role }  (localStorage if "remember me", else sessionStorage)
*/

const REDIRECT_CUSTOMER = "../../LANDINGPAGE/HTML/Home.html";
const REDIRECT_ADMIN = "../../ADMIN/HTML/Dashboard.html";

const USERS_KEY = "pa_users";
const SESSION_KEY = "pa_session";

async function hashPassword(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch { return []; }
}

// Siguraduha nga naay demo accounts (bisan kung ang admin nag-save na og sample customers)
async function seedUsers() {
    const users = getUsers();
    const today = new Date().toISOString().slice(0, 10);
    const demo = [
        { name: "Admin", email: "admin@prestige.com", pw: "Admin@123", role: "admin" },
        { name: "Customer", email: "customer@prestige.com", pw: "Customer@123", role: "customer" }
    ];
    let changed = false;
    for (const d of demo) {
        const found = users.find(u => u.email.toLowerCase() === d.email);
        if (!found) {
            users.push({
                id: users.reduce((m, u) => Math.max(m, u.id), 0) + 1,
                name: d.name, email: d.email, passwordHash: await hashPassword(d.pw),
                role: d.role, joined: today, status: "Active"
            });
            changed = true;
        } else if (!found.passwordHash || found.role !== d.role) {
            found.passwordHash = await hashPassword(d.pw);
            found.role = d.role; changed = true;
        }
    }
    if (changed) localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
    } catch { return null; }
}

function redirectByRole(role) {
    window.location.href = role === "admin" ? REDIRECT_ADMIN : REDIRECT_CUSTOMER;
}

const form = document.getElementById("loginForm");
const emailEl = document.getElementById("email");
const passEl = document.getElementById("password");
const emailErr = document.getElementById("emailError");
const passErr = document.getElementById("passwordError");
const alertBox = document.getElementById("formAlert");
const submitBtn = document.getElementById("submitBtn");
const toggleBtn = document.getElementById("togglePw");
const rememberEl = document.getElementById("remember");

function showAlert(msg, type = "error") {
    alertBox.textContent = msg;
    alertBox.className = "alert" + (type === "success" ? " success" : "");
    alertBox.hidden = false;
}

function clearErrors() {
    emailErr.textContent = "";
    passErr.textContent = "";
    emailEl.classList.remove("invalid");
    passEl.classList.remove("invalid");
    alertBox.hidden = true;
}

function validate() {
    let ok = true;
    const email = emailEl.value.trim();
    if (!email) {
        emailErr.textContent = "Email is required.";
        emailEl.classList.add("invalid"); ok = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailErr.textContent = "Enter a valid email address.";
        emailEl.classList.add("invalid"); ok = false;
    }
    if (!passEl.value) {
        passErr.textContent = "Password is required.";
        passEl.classList.add("invalid"); ok = false;
    }
    return ok;
}

toggleBtn.addEventListener("click", () => {
    const show = passEl.type === "password";
    passEl.type = show ? "text" : "password";
    toggleBtn.textContent = show ? "Hide" : "Show";
    toggleBtn.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();
    if (!validate()) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Logging in...";

    const email = emailEl.value.trim().toLowerCase();
    const hash = await hashPassword(passEl.value);
    const user = getUsers().find(u => u.email.toLowerCase() === email && u.passwordHash === hash);

    if (user && user.status === "Blocked") {
        showAlert("This account has been blocked. Please contact support.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Log In";
        return;
    }

    if (!user) {
        showAlert("Incorrect email or password.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Log In";
        return;
    }

    const session = { id: user.id, name: user.name, email: user.email, role: user.role };
    const store = rememberEl.checked ? localStorage : sessionStorage;
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    store.setItem(SESSION_KEY, JSON.stringify(session));

    showAlert(`Welcome back, ${user.name}! Redirecting...`, "success");
    setTimeout(() => redirectByRole(user.role), 700);
});

// Seed una, dayon i-check kung naka-login na
seedUsers().then(() => {
    const existing = getSession();
    if (existing) redirectByRole(existing.role);
});