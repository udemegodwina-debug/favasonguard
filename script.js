/* ═══════════════════════════════════════════
   FAVASON GUARD — script.js
═══════════════════════════════════════════ */

// ── 1. NAV: Scroll shadow + hamburger ──────────────────────────────
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileLinks = document.querySelectorAll('.mobile-link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
});

hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

mobileLinks.forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});


// ── 2. TERMINAL ANIMATION ──────────────────────────────────────────
// Simulates equity dropping to 5% and Kill-Switch firing
const tEquity   = document.getElementById('tEquity');
const tDD       = document.getElementById('tDD');
const tLineStatus = document.getElementById('tLineStatus');
const tLineKill   = document.getElementById('tLineKill');

let startBalance = 10000;
let currentEquity = 9750;
let animating = false;

function formatCurrency(n) {
  return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function formatPct(n) {
  return n.toFixed(2) + '%';
}

function runTerminalSim() {
  if (animating) return;
  animating = true;

  // Reset
  currentEquity = 9750;
  tEquity.textContent = formatCurrency(currentEquity);
  tDD.textContent = '-2.50%';
  tDD.classList.remove('danger');
  tLineStatus.innerHTML = '<span class="t-comment">// Status: Watching...</span>';
  tLineKill.classList.add('hidden');

  const interval = setInterval(() => {
    currentEquity -= 50;
    const dd = ((startBalance - currentEquity) / startBalance) * 100;

    tEquity.textContent = formatCurrency(currentEquity);
    tDD.textContent = '-' + formatPct(dd);

    if (dd >= 4) {
      tDD.classList.add('danger');
      tLineStatus.innerHTML = '<span class="t-warn">// WARNING: Approaching limit...</span>';
    }

    if (dd >= 5) {
      clearInterval(interval);
      tLineStatus.innerHTML = '<span class="t-kill">// LIMIT BREACHED — Executing Kill-Switch...</span>';
      setTimeout(() => {
        tLineKill.classList.remove('hidden');
        animating = false;
      }, 600);
    }
  }, 350);
}

// Auto-run once on load (after a short delay so user sees it)
setTimeout(runTerminalSim, 1800);

// Re-run when terminal scrolls into view
const terminalObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !animating) {
      setTimeout(runTerminalSim, 500);
    }
  });
}, { threshold: 0.5 });

const terminalEl = document.querySelector('.hero__terminal');
if (terminalEl) terminalObserver.observe(terminalEl);


// ── 3. DEMO PLAYER ────────────────────────────────────────────────
const playBtn      = document.getElementById('playBtn');
const demoOverlay  = document.getElementById('demoOverlay');
const demoIframe   = document.getElementById('demoIframe');
const demoMock     = document.getElementById('demoMock');

const mockEquity   = document.getElementById('mockEquity');
const mockDD       = document.getElementById('mockDD');
const mockTrades   = document.getElementById('mockTrades');
const mockStatus   = document.getElementById('mockStatus');
const mockKill     = document.getElementById('mockKill');

playBtn.addEventListener('click', () => {
  demoOverlay.classList.add('hidden');

  // If real YouTube URL is set, use iframe; otherwise show mock animation
  const realSrc = demoIframe.dataset.src;
  if (realSrc && realSrc.includes('youtube.com/embed/YOUR_VIDEO_ID') === false) {
    demoIframe.src = realSrc;
    demoIframe.classList.remove('hidden');
  } else {
    // Show mock MT5 simulation
    demoMock.classList.remove('hidden');
    runMockSimulation();
  }
});

function runMockSimulation() {
  let equity = 10000;
  const balance = 10000;
  let dd = 0;

  const sim = setInterval(() => {
    equity -= 100;
    dd = ((balance - equity) / balance) * 100;

    mockEquity.textContent = formatCurrency(equity);
    mockDD.textContent = '-' + formatPct(dd);

    if (dd >= 3) {
      mockDD.classList.add('red');
      mockStatus.textContent = '⚠ NEAR LIMIT';
      mockStatus.style.color = 'var(--yellow)';
    }

    if (dd >= 5) {
      clearInterval(sim);
      mockEquity.textContent = formatCurrency(equity);
      mockDD.textContent = '-5.00%';
      mockTrades.textContent = '0';
      mockStatus.textContent = '● LOCKED';
      mockStatus.style.color = 'var(--red)';
      mockKill.classList.remove('hidden');
    }
  }, 400);
}


// ── 4. REPORT FORM ────────────────────────────────────────────────
const reportForm = document.getElementById('reportForm');

reportForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name    = document.getElementById('r-name').value.trim();
  const email   = document.getElementById('r-email').value.trim();
  const plan    = document.getElementById('r-plan').value;
  const issue   = document.getElementById('r-issue').value.trim();

  if (!name || !email || !issue) {
    alert('Please fill in your name, email, and describe the issue.');
    return;
  }

  const subject = encodeURIComponent(`Favason Guard — Issue Report from ${name}`);
  const body    = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nPlan: ${plan || 'Not specified'}\n\nIssue Description:\n${issue}`
  );

  window.location.href = `mailto:favasonguard01@gmail.com?subject=${subject}&body=${body}`;
});


// ── 5. SCROLL-IN ANIMATIONS ───────────────────────────────────────
// Fade-up effect on feature cards, pricing cards, how-steps
const animEls = document.querySelectorAll(
  '.feature-card, .pricing-card, .how__step, .demo__player'
);

const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.animationDelay = `${i * 60}ms`;
      entry.target.classList.add('fade-up-visible');
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

animEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
  fadeObserver.observe(el);
});

// Inject the CSS class trigger via JS (avoids needing extra CSS)
const style = document.createElement('style');
style.textContent = `.fade-up-visible { opacity: 1 !important; transform: translateY(0) !important; }`;
document.head.appendChild(style);


// ── 6. ACTIVE NAV LINK HIGHLIGHTING ──────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav__links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.toggle(
          'nav-active',
          link.getAttribute('href') === '#' + entry.target.id
        );
      });
    }
  });
}, { rootMargin: '-40% 0px -40% 0px' });

sections.forEach(s => sectionObserver.observe(s));

// Add nav-active style
const navStyle = document.createElement('style');
navStyle.textContent = `.nav-active { color: var(--gold-light) !important; }`;
document.head.appendChild(navStyle);