/* ============================================================
   ASTA — index.js (Landing Page)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initCommon(220);
  loadMemberCount();
  setupRealtimeCount();
});

// ── MEMBER COUNT ──────────────────────────────────────────────
async function loadMemberCount() {
  try {
    const { count } = await sb
      .from(ASTA_CONFIG.TABLE)
      .select('*', { count: 'exact', head: true });

    const c = count ?? 0;
    animateCount('memberCount', c);
    animateCount('statCount', c);
  } catch (err) {
    console.warn('Could not load member count:', err);
  }
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  if (target === 0) { el.textContent = '0'; return; }

  let current = 0;
  const step = Math.ceil(target / 40);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 30);
}

// ── REALTIME ──────────────────────────────────────────────────
function setupRealtimeCount() {
  sb.channel('landing-realtime')
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: ASTA_CONFIG.TABLE,
    }, () => {
      loadMemberCount();
    })
    .subscribe();
}
