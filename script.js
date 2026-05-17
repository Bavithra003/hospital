/* ══════════════════════════════════════
   MEDICORE AI — MAIN SCRIPT
   Navigation, Utilities, Init
   ══════════════════════════════════════ */
 
// ── Page Navigation ──────────────────────────────────
const navItems = document.querySelectorAll('.nav-item');
const pages    = document.querySelectorAll('.page');
const pageTitle = document.getElementById('pageTitle');
 
const pageTitles = {
  dashboard:    'Dashboard',
  doctors:      'Available Doctors',
  appointments: 'Appointments',
  queue:        'Queue Tracking',
  medicine:     'Medicine Reminders',
  chatbot:      'AI Consultation',
  guide:        'Module Guide'
};
 
navItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const target = item.dataset.page;
    navItems.forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    pages.forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${target}`)?.classList.add('active');
    pageTitle.textContent = pageTitles[target] || target;
    // close sidebar on mobile
    if (window.innerWidth <= 768) sidebar.classList.remove('open');
  });
});
 
// Mobile sidebar toggle
const sidebar    = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
menuToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
 
// ── Toast Notifications ──────────────────────────────
window.showToast = function(message, type = 'info', duration = 3500) {
  const icons = { success: 'fa-check-circle', error: 'fa-circle-xmark', info: 'fa-circle-info', warning: 'fa-triangle-exclamation' };
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type]} toast-icon"></i><span>${message}</span>`;
  container.appendChild(toast);
  // update notification badge
  const badge = document.getElementById('notifBadge');
  badge.textContent = parseInt(badge.textContent || 0) + 1;
  setTimeout(() => { toast.style.animation = 'none'; toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, duration);
};
 
// ── Date/Time Helpers ────────────────────────────────
window.formatDate = (d) => {
  const dt = new Date(d);
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};
window.formatTime = (t) => t; // already formatted
 
window.getTodayStr = () => {
  const d = new Date(); const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
};
 
// Set today as default date for date inputs
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('input[type="date"]').forEach(inp => {
    if (!inp.value) inp.value = getTodayStr();
  });
});
 
// ── Local Storage Helpers ────────────────────────────
window.saveData = (key, data) => localStorage.setItem(`medicore_${key}`, JSON.stringify(data));
window.loadData = (key, fallback = []) => {
  try { return JSON.parse(localStorage.getItem(`medicore_${key}`)) || fallback; } catch { return fallback; }
};
 
// ── Notification Badge click → clear ─────────────────
document.getElementById('notifBtn').addEventListener('click', () => {
  document.getElementById('notifBadge').textContent = '0';
});
 
console.log('%cMediCore AI Hospital v2.0', 'color:#06b6d4;font-size:18px;font-weight:bold;');
console.log('%cAll modules loaded ✓', 'color:#34d399;font-size:12px;');
 