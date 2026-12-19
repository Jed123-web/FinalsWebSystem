/* Prestige Apparel – Login (vanilla JS, LocalStorage)
   Shared keys (use the SAME ones in SignUp, profile, admin):
   - pa_users   : array of { id, name, email, passwordHash, role }
   - pa_session : { id, name, email, role }  (localStorage if "remember me", else sessionStorage)
*/

// ---- Redirect targets (edit to match your filenames) ----
const REDIRECT_CUSTOMER = "../../LANDINGPAGE/HTML/home.html";
const REDIRECT_ADMIN = "../../ADMIN/HTML/dashboard.html";

const USERS_KEY = "pa_users";
const SESSION_KEY = "pa_session";

// ---- Helpers ----
async function hashPassword(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch { return []; }
}

async function seedUsers() {
    if (getUsers().length) return;
    const users = [
        { id: 1, name: "Admin", email: "admin@prestige.com", passwordHash: await hashPassword("Admin@123"), role: "admin" },
        { id: 2, name: "Customer", email: "customer@prestige.com", passwordHash: await hashPassword("Customer@123"), role: "customer" }
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
    } catch { return null; }
}

function redirectByRole(role) {
    window.location.href = role === "admin" ? REDIRECT_ADMIN : REDIRECT_CUSTOMER;
}

// ---- DOM ----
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

// Show / hide password
toggleBtn.addEventListener("click", () => {
    const show = passEl.type === "password";
    passEl.type = show ? "text" : "password";
    toggleBtn.textContent = show ? "Hide" : "Show";
    toggleBtn.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

// Submit
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();
    if (!validate()) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Logging in...";

    const email = emailEl.value.trim().toLowerCase();
    const hash = await hashPassword(passEl.value);
    const user = getUsers().find(u => u.email.toLowerCase() === email && u.passwordHash === hash);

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

// Init
seedUsers();
const existing = getSession();
if (existing) redirectByRole(existing.role);