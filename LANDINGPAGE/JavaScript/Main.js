// Shared by every Landing page
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2800); }

// Nav: hairline on scroll, mobile menu (closes on link, outside click, Escape)
const nav = $('#nav'), links = $('#links'), burger = $('#burger');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20), { passive: true });
function setMenu(open) { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Fade-in on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
$$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });

// Footer newsletter (front-end only: validates, does not send or store)
const form = $('#sub'), email = $('#email'), msg = $('#subMsg');
form.addEventListener('submit', e => {
  e.preventDefault();
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
  msg.className = ok ? 'ok' : 'err';
  msg.textContent = ok ? 'You are subscribed. Thank you!' : 'Please enter a valid email address.';
  if (ok) { toast("Thanks! You're on the list."); form.reset(); } else email.focus();
});
$$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
