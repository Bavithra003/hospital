/* ══════════════════════════════════════
   MEDICORE AI — QUEUE TRACKING MODULE
   ══════════════════════════════════════ */
 
const ALL_DEPARTMENTS = [
  'General Medicine', 'Cardiology', 'Neurology',
  'Orthopedics', 'Pediatrics', 'Dermatology',
  'Gynecology', 'Emergency', 'Laboratory', 'Radiology'
];
 
const DEPT_COLORS = {
  'General Medicine': '#06b6d4', 'Cardiology': '#f97066',
  'Neurology':        '#a78bfa', 'Orthopedics': '#fbbf24',
  'Pediatrics':       '#34d399', 'Dermatology': '#f472b6',
  'Gynecology':       '#06b6d4', 'Emergency':   '#ef4444',
  'Laboratory':       '#8b5cf6', 'Radiology':   '#f97316'
};
 
// Seed initial queue data
function getQueues() {
  let q = loadData('queues', null);
  if (!q) {
    q = {
      'General Medicine': [
        { id: 1, name: 'Arun Kumar',   status: 'in-progress', waited: 5  },
        { id: 2, name: 'Meena Devi',   status: 'called',      waited: 12 },
        { id: 3, name: 'Karthik S.',   status: 'waiting',     waited: 18 },
        { id: 4, name: 'Ravi Shankar', status: 'waiting',     waited: 24 },
        { id: 5, name: 'Priya K.',     status: 'waiting',     waited: 30 },
      ],
      'Cardiology': [
        { id: 1, name: 'Senthil M.',   status: 'in-progress', waited: 8  },
        { id: 2, name: 'Lakshmi R.',   status: 'waiting',     waited: 20 },
        { id: 3, name: 'Bala V.',      status: 'waiting',     waited: 32 },
      ],
      'Neurology': [
        { id: 1, name: 'Deepa N.',     status: 'called',      waited: 15 },
        { id: 2, name: 'Mani S.',      status: 'waiting',     waited: 28 },
      ],
      'Orthopedics': [
        { id: 1, name: 'Suresh P.',    status: 'in-progress', waited: 3  },
        { id: 2, name: 'Anbu K.',      status: 'waiting',     waited: 17 },
        { id: 3, name: 'Viji T.',      status: 'waiting',     waited: 31 },
        { id: 4, name: 'Kumar D.',     status: 'waiting',     waited: 45 },
      ],
      'Pediatrics': [
        { id: 1, name: 'Baby Arjun',   status: 'in-progress', waited: 2  },
        { id: 2, name: 'Baby Kavya',   status: 'waiting',     waited: 14 },
        { id: 3, name: 'Baby Rohit',   status: 'waiting',     waited: 26 },
      ],
      'Emergency': [
        { id: 1, name: 'URGENT - 001', status: 'in-progress', waited: 0  },
        { id: 2, name: 'URGENT - 002', status: 'called',      waited: 1  },
      ],
    };
    saveData('queues', q);
  }
  return q;
}
 
let queues = getQueues();
let nextQueueId = {};
ALL_DEPARTMENTS.forEach(dept => {
  nextQueueId[dept] = queues[dept] ? queues[dept].length + 1 : 1;
});
 
function renderQueuePage() {
  const container = document.getElementById('queueDepartments');
  if (!container) return;
  container.innerHTML = ALL_DEPARTMENTS.map(dept => {
    const items = queues[dept] || [];
    const color = DEPT_COLORS[dept] || '#06b6d4';
    return `
      <div class="dept-queue-card">
        <div class="dept-header">
          <span class="dept-name" style="color:${color}">${dept}</span>
          <span class="dept-count" style="background:${color}22;color:${color}">${items.length} waiting</span>
        </div>
        <div class="queue-list" id="qlist-${dept.replace(/\s+/g,'_')}">
          ${items.length === 0 ? '<div class="empty-state"><i class="fa-solid fa-check-circle" style="font-size:24px"></i><p>No queue</p></div>' :
            items.map((item, idx) => `
              <div class="queue-item ${item.status === 'your-turn' ? 'your-turn-item' : ''}">
                <span class="queue-num" style="color:${color}">#${item.id}</span>
                <span class="queue-name">${item.name}</span>
                <span class="queue-wait">~${item.waited} min</span>
                <span class="queue-status-badge ${item.status}">${statusLabel(item.status)}</span>
              </div>
            `).join('')}
        </div>
        <div class="dept-actions">
          <button class="btn-call-next" onclick="callNext('${dept}')"><i class="fa-solid fa-bell"></i> Call Next</button>
          <button class="btn-call-next" onclick="clearCompleted('${dept}')" style="background:rgba(249,112,102,0.08);border-color:rgba(249,112,102,0.2);color:var(--coral)"><i class="fa-solid fa-check"></i> Done</button>
        </div>
      </div>
    `;
  }).join('');
}
 
function statusLabel(s) {
  return { 'in-progress': '🟢 In Room', 'called': '📢 Called', 'waiting': '⏳ Waiting', 'your-turn': '🔔 Your Turn!' }[s] || s;
}
 
window.joinQueue = function() {
  const dept = document.getElementById('queueDeptSelect').value;
  const name = document.getElementById('queuePatientName').value.trim();
  if (!dept) { showToast('Please select a department', 'warning'); return; }
  if (!name) { showToast('Please enter patient name', 'warning'); return; }
  if (!queues[dept]) queues[dept] = [];
  const id = nextQueueId[dept]++;
  const waitEstimate = (queues[dept].length) * 12 + 8;
  queues[dept].push({ id, name, status: 'waiting', waited: waitEstimate });
  saveData('queues', queues);
  renderQueuePage();
  document.getElementById('queuePatientName').value = '';
  document.getElementById('queueDeptSelect').value = '';
  showToast(`${name} joined ${dept} queue — Token #${id}`, 'success');
  // show token popup
  setTimeout(() => { showToast(`⏳ Estimated wait: ~${waitEstimate} minutes`, 'info', 5000); }, 500);
};
 
window.callNext = function(dept) {
  if (!queues[dept] || !queues[dept].length) { showToast(`No patients in ${dept} queue`, 'info'); return; }
  const waiting = queues[dept].filter(i => i.status === 'waiting');
  const called  = queues[dept].find(i => i.status === 'called');
  const inProg  = queues[dept].find(i => i.status === 'in-progress');
  if (inProg) inProg.status = 'done';
  if (called) called.status = 'in-progress';
  if (waiting.length) { waiting[0].status = 'called'; showToast(`Calling ${waiting[0].name} — ${dept}`, 'info'); }
  // remove done items
  queues[dept] = queues[dept].filter(i => i.status !== 'done');
  // re-number
  queues[dept].forEach((item, idx) => item.id = idx + 1);
  // update wait times
  queues[dept].forEach((item, idx) => item.waited = idx * 12);
  saveData('queues', queues);
  renderQueuePage();
};
 
window.clearCompleted = function(dept) {
  if (!queues[dept]) return;
  const inProg = queues[dept].find(i => i.status === 'in-progress');
  if (inProg) {
    queues[dept] = queues[dept].filter(i => i.status !== 'in-progress');
    queues[dept].forEach((item, idx) => { item.id = idx + 1; item.waited = idx * 12; });
    saveData('queues', queues);
    renderQueuePage();
    showToast(`Patient cleared from ${dept}`, 'success');
  } else {
    showToast('No patient currently in room', 'warning');
  }
};
 
// ── Live queue simulation ─────────────────────────────
let queueSimTimer = null;
function startQueueSim() {
  queueSimTimer = setInterval(() => {
    if (!document.getElementById('page-queue').classList.contains('active')) return;
    // Decrease wait times by 1 minute
    ALL_DEPARTMENTS.forEach(dept => {
      if (!queues[dept]) return;
      queues[dept].forEach(item => {
        if (item.waited > 0) item.waited = Math.max(0, item.waited - 1);
      });
    });
    saveData('queues', queues);
    // Re-render every 30s
    renderQueuePage();
  }, 30000);
}
 
document.addEventListener('DOMContentLoaded', () => {
  renderQueuePage();
  startQueueSim();
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (item.dataset.page === 'queue') setTimeout(renderQueuePage, 100);
    });
  });
});