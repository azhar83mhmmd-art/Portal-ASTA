/* ============================================================
   ASTA — Shared JS Utilities
   ============================================================ */

// ── CONFIG ──────────────────────────────────────────────────
const ASTA_CONFIG = {
  SUPABASE_URL: 'https://jrnqnviqzvkbnolkulif.supabase.co',
  SUPABASE_KEY: 'sb_publishable_kTlZXF3-MFg4bcXDTHGlaQ_RDjEW2T1',
  WA_GROUP_LINK: 'https://whatsapp.com/channel/0029VbCN9yLEwEjsv7W8W61G',
  TABLE: 'asta_members',
};

// ── SUPABASE CLIENT ──────────────────────────────────────────
const sb = supabase.createClient(ASTA_CONFIG.SUPABASE_URL, ASTA_CONFIG.SUPABASE_KEY);

// ── STARFIELD ────────────────────────────────────────────────
function initStarfield(canvasId = 'starfield', count = 200) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [], w, h, rafId;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createStars() {
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.15,
        o: Math.random() * 0.75 + 0.1,
        speed: Math.random() * 0.25 + 0.04,
        dir: 1,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.o += s.speed * s.dir;
      if (s.o > 0.9 || s.o < 0.08) s.dir *= -1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 220, 255, ${s.o})`;
      ctx.fill();
    }
    rafId = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); createStars(); });
  resize();
  createStars();
  draw();
}

// ── NAV ──────────────────────────────────────────────────────
function initNav() {
  const nav = document.getElementById('nav');
  const ham = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');

  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  if (ham && menu) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      menu.classList.toggle('open');
    });
  }
}

function closeMobile() {
  const ham = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (ham) ham.classList.remove('open');
  if (menu) menu.classList.remove('open');
}

// ── FADE UP OBSERVER ─────────────────────────────────────────
function initFadeObserver() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.07 });

  document.querySelectorAll('.fade-up').forEach((el) => obs.observe(el));
}

// ── TOAST ────────────────────────────────────────────────────
function showToast(msg, type = 'success', duration = 2800) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

// ── DATES ─────────────────────────────────────────────────────
function formatDateID(iso) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDateShort(iso) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// ── COPY TO CLIPBOARD ─────────────────────────────────────────
function copyToClipboard(text, successMsg = 'Disalin!') {
  navigator.clipboard.writeText(text).then(() => showToast(successMsg, 'info'));
}

// ── LOGO SVG ──────────────────────────────────────────────────
function getLogoSVG(size = 30, gradId = 'lg_shared') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="15" cy="15" r="14" stroke="url(#${gradId})" stroke-width="1.5"/>
    <circle cx="15" cy="15" r="5" fill="url(#${gradId})"/>
    <ellipse cx="15" cy="15" rx="14" ry="5" stroke="url(#${gradId})" stroke-width="1.2" stroke-dasharray="3 2"/>
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="30" y2="30" gradientUnits="userSpaceOnUse">
        <stop stop-color="#60a5fa"/>
        <stop offset="1" stop-color="#a78bfa"/>
      </linearGradient>
    </defs>
  </svg>`;
}

// ── INIT COMMON ───────────────────────────────────────────────
function initCommon(starCount = 200) {
  initStarfield('starfield', starCount);
  initNav();
  initFadeObserver();
}
