/* ══════════════════════════════════════
   MEDICORE AI — DASHBOARD MODULE
   ══════════════════════════════════════ */
 
const QUEUE_DEPTS_DASH = [
  { name: 'General',     count: 8,  color: '#06b6d4' },
  { name: 'Cardiology',  count: 5,  color: '#f97066' },
  { name: 'Ortho',       count: 3,  color: '#a78bfa' },
  { name: 'Pediatrics',  count: 6,  color: '#fbbf24' },
  { name: 'Neuro',       count: 4,  color: '#34d399' },
];
 
const SAMPLE_APPTS = [
  { patient: 'Arun Kumar',  doctor: 'Dr. Priya Sharma',    time: '09:30 AM', status: 'confirmed' },
  { patient: 'Meena Devi',  doctor: 'Dr. Rajan Patel',     time: '10:00 AM', status: 'pending'   },
  { patient: 'Karthik S.',  doctor: 'Dr. Lakshmi Rao',     time: '11:00 AM', status: 'confirmed' },
  { patient: 'Sakthi R.',   doctor: 'Dr. Mohan Krishnan',  time: '02:30 PM', status: 'cancelled' },
];
 
function renderDashboard() {
  renderDashAppts();
  renderDashMeds();
  renderQueueBars();
  animateStatNums();
}
 
// ── Recent Appointments ──────────────────────────────
function renderDashAppts() {
  const container = document.getElementById('dashApptList');
  if (!container) return;
  const appts = loadData('appointments', SAMPLE_APPTS);
  const recent = appts.slice(-5).reverse();
  if (!recent.length) { container.innerHTML = '<div class="empty-state"><i class="fa-solid fa-calendar-xmark"></i><p>No appointments yet</p></div>'; return; }
  container.innerHTML = recent.map(a => `
    <div class="appt-item">
      <div class="appt-dot ${a.status}"></div>
      <div class="appt-info">
        <strong>${a.patient}</strong>
        <span>${a.doctor || a.doctorName || '—'} · ${a.department || ''}</span>
      </div>
      <span class="appt-time">${a.time || a.apptTime || ''}</span>
    </div>
  `).join('');
}
 
// ── Medicine Timeline ─────────────────────────────────
function renderDashMeds() {
  const container = document.getElementById('dashMedList');
  if (!container) return;
  const meds = loadData('medicines', []);
  if (!meds.length) { container.innerHTML = '<div class="empty-state"><i class="fa-solid fa-pills"></i><p>No reminders set</p></div>'; return; }
  const now = new Date();
  const nowMins = now.getHours()*60 + now.getMinutes();
  const items = [];
  meds.forEach(m => {
    (m.times || []).forEach(t => {
      const [h, min] = t.split(':').map(Number);
      const timeMins = h*60 + min;
      const diff = timeMins - nowMins;
      let status = diff > 30 ? 'upcoming' : diff >= -30 ? 'due' : 'taken';
      items.push({ name: m.name, dose: m.dosage, time: t, status, diff });
    });
  });
  items.sort((a,b) => a.diff - b.diff);
  const top5 = items.slice(0,6);
  container.innerHTML = top5.map(i => `
    <div class="med-time-item">
      <span class="med-time-badge">${formatHHMM(i.time)}</span>
      <div class="med-time-info">
        <strong>${i.name}</strong>
        <span>${i.dose}</span>
      </div>
      <span class="med-status ${i.status}">${i.status === 'taken' ? '✓ Taken' : i.status === 'due' ? '⚡ Due Now' : '⏰ Upcoming'}</span>
    </div>
  `).join('');
  document.getElementById('statMeds').textContent = meds.length;
}
 
function formatHHMM(t) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2,'0')} ${ampm}`;
}
 
// ── Queue Bars ────────────────────────────────────────
function renderQueueBars() {
  const container = document.getElementById('dashQueueBars');
  if (!container) return;
  const queues = loadData('queues', {});
  const maxCount = 12;
  container.innerHTML = QUEUE_DEPTS_DASH.map(dept => {
    const real = queues[dept.name] ? queues[dept.name].length : dept.count;
    const pct  = Math.min((real / maxCount) * 100, 100);
    document.getElementById('statQueue').textContent = Object.values(queues).reduce((a,b)=>a+b.length,0) || 26;
    return `
      <div class="queue-bar-item">
        <div class="queue-bar-track">
          <div class="queue-bar-fill" style="height:${pct}%;background:${dept.color};"></div>
        </div>
        <span class="queue-bar-num" style="color:${dept.color}">${real}</span>
        <span class="queue-bar-label">${dept.name}</span>
      </div>
    `;
  }).join('');
}
 
// ── Stat Number Animation ─────────────────────────────
function animateStatNums() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = parseInt(el.textContent);
    let current = 0;
    const step = Math.ceil(target / 30);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}
 
// ── Init & Live Refresh ───────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderDashboard();
  // Refresh dashboard every 30 seconds
  setInterval(() => {
    if (document.getElementById('page-dashboard').classList.contains('active')) {
      renderDashMeds();
      renderQueueBars();
      renderDashAppts();
    }
  }, 30000);
});
 
// Re-render when navigating to dashboard
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    if (item.dataset.page === 'dashboard') setTimeout(renderDashboard, 100);
  });
});
 