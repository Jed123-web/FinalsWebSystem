// Shared by every Landing page
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

let toastTimer;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// Nav: hairline on scroll, mobile menu (closes on link, outside click, Escape)
const nav = $('#nav'), links = $('#links'), burger = $('#burger');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
function setMenu(open) { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Fade-in on scroll (shows everything right away if the browser can't observe)
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
} else {
  $$('.reveal').forEach(el => el.classList.add('in'));
}

// Footer newsletter (front-end only: validates, does not send or store)
const form = $('#sub'), emailInput = $('#email'), subMsg = $('#subMsg');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim());
  subMsg.className = ok ? 'ok' : 'err';
  subMsg.textContent = ok ? 'You are subscribed. Thank you!' : 'Please enter a valid email address.';
  if (ok) { toast("Thanks! You're on the list."); form.reset(); } else emailInput.focus();
});

// Pages that are not built yet (footer links): tell the visitor instead of doing nothing
$$('a[href="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast('This page is coming soon.'); }));

// ---------- Account: konektado ang store sa Log In / Sign Up / Admin ----------
const LOGIN_URL = '../../LogIn/HTML/LogIn.html';
const ADMIN_URL = '../../ADMIN/HTML/Dashboard.html';
const SESSION_KEY = 'pa_session';
function getSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY)); }
  catch (e) { return null; }
}
function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
}

(function accountNav() {
  const cta = $('.links .cta-sm');
  const user = getSession();
  if (!cta || !user) return;                      // ang bisita makita gihapon ang "Get Started"

  const first = String(user.name || 'Account').trim().split(' ')[0];
  if (user.role === 'admin') {
    cta.textContent = 'Admin panel';
    cta.href = ADMIN_URL;
  } else {
    cta.textContent = 'Hi, ' + first;
    cta.href = 'Home.html';
    cta.title = user.email;
  }

  const out = document.createElement('a');
  out.href = LOGIN_URL;
  out.className = 'logout-link';
  out.textContent = 'Log out';
  out.addEventListener('click', logout);
  cta.after(out);

  // Get Started page: dili na kinahanglan ang Sign Up / Log In
  $$('.gs a[href*="SignUp"], .gs a[href*="LogIn"]').forEach(a => {
    a.textContent = "You're logged in";
    a.href = 'Product.html';
  });
})();