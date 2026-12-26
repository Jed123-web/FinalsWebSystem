/* Prestige Apparel – Sign Up (vanilla JS, LocalStorage)
   Parehas nga keys ug hashing sa Login:
   - pa_users : array of { id, name, email, passwordHash, role, joined, status }
*/

const REDIRECT_LOGIN = "../../LogIn/HTML/LogIn.html";
const SESSION_KEY = "pa_session";

// Naka-login na? Dili na kinahanglan mo-sign up.
(function () {
    try {
        const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
        if (s) window.location.replace(s.role === "admin" ? "../../ADMIN/HTML/Dashboard.html" : "../../LANDINGPAGE/HTML/Home.html");
    } catch (e) { }
})();

const USERS_KEY = "pa_users";

async function hashPassword(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch { return []; }
}

const form = document.getElementById("signupForm");
const nameEl = document.getElementById("name");
const emailEl = document.getElementById("email");
const passEl = document.getElementById("password");
const confirmEl = document.getElementById("confirm");
const termsEl = document.getElementById("terms");
const alertBox = document.getElementById("formAlert");
const submitBtn = document.getElementById("submitBtn");
const strengthBar = document.getElementById("strengthBar");
const strengthText = document.getElementById("strengthText");

const errors = {
    name: document.getElementById("nameError"),
    email: document.getElementById("emailError"),
    password: document.getElementById("passwordError"),
    confirm: document.getElementById("confirmError"),
    terms: document.getElementById("termsError")
};

function setError(key, input, msg) {
    errors[key].textContent = msg;
    if (input) input.classList.add("invalid");
}

function clearErrors() {
    Object.values(errors).forEach(el => (el.textContent = ""));
    [nameEl, emailEl, passEl, confirmEl].forEach(i => i.classList.remove("invalid"));
    alertBox.hidden = true;
}

function showAlert(msg, type = "error") {
    alertBox.textContent = msg;
    alertBox.className = "alert" + (type === "success" ? " success" : "");
    alertBox.hidden = false;
}

function scorePassword(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score; // 0-4
}

passEl.addEventListener("input", () => {
    const s = scorePassword(passEl.value);
    const levels = [
        { w: "0%", c: "#b3382c", t: "Use 8+ characters with a letter and a number." },
        { w: "25%", c: "#b3382c", t: "Weak" },
        { w: "50%", c: "#c98a2b", t: "Fair" },
        { w: "75%", c: "#9a7d45", t: "Good" },
        { w: "100%", c: "#3e6b2a", t: "Strong" }
    ];
    const lvl = passEl.value ? levels[Math.max(1, s)] : levels[0];
    strengthBar.style.width = lvl.w;
    strengthBar.style.background = lvl.c;
    strengthText.textContent = lvl.t;
});

document.querySelectorAll(".pw__toggle").forEach(btn => {
    btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.target);
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.textContent = show ? "Hide" : "Show";
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
});

function validate() {
    let ok = true;
    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const pw = passEl.value;

    if (name.length < 2) { setError("name", nameEl, "Please enter your full name."); ok = false; }

    if (!email) { setError("email", emailEl, "Email is required."); ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("email", emailEl, "Enter a valid email address."); ok = false; }

    if (pw.length < 8) { setError("password", passEl, "Password must be at least 8 characters."); ok = false; }
    else if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) { setError("password", passEl, "Include at least one letter and one number."); ok = false; }

    if (!confirmEl.value) { setError("confirm", confirmEl, "Please confirm your password."); ok = false; }
    else if (confirmEl.value !== pw) { setError("confirm", confirmEl, "Passwords do not match."); ok = false; }

    if (!termsEl.checked) { setError("terms", null, "You must agree to continue."); ok = false; }

    return ok;
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();
    if (!validate()) return;

    const email = emailEl.value.trim().toLowerCase();
    const users = getUsers();

    if (users.some(u => u.email.toLowerCase() === email)) {
        setError("email", emailEl, "An account with this email already exists.");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating account...";

    const newUser = {
        id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
        name: nameEl.value.trim(),
        email,
        passwordHash: await hashPassword(passEl.value),
        role: "customer", // sign-up customer ra ang ma-create; ang admin manual ra
        joined: new Date().toISOString().slice(0, 10), // gigamit sa admin Customers page
        status: "Active"
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    showAlert("Account created! Redirecting to log in...", "success");
    setTimeout(() => { window.location.href = REDIRECT_LOGIN; }, 1000);
});