/* ══════════════════════════════════════
   MEDICORE AI — MEDICINE REMINDERS MODULE
   ══════════════════════════════════════ */
 
const FREQ_TIMES = {
  once:   ['08:00'],
  twice:  ['08:00', '20:00'],
  thrice: ['07:00', '13:00', '21:00'],
};
 
let medCheckInterval = null;
let snoozedMed = null;
let snoozeTimer = null;
 
// ── Add Reminder ─────────────────────────────────────
window.addMedicineReminder = function() {
  const name  = document.getElementById('medName').value.trim();
  const dose  = document.getElementById('medDose').value.trim();
  const freq  = document.getElementById('medFreq').value;
  const start = document.getElementById('medStart').value;
  const end   = document.getElementById('medEnd').value;
  const food  = document.getElementById('medFood').value;
  const notes = document.getElementById('medNotes').value.trim();
  if (!name) { showToast('Enter medicine name', 'warning'); return; }
  if (!dose) { showToast('Enter dosage', 'warning'); return; }
  let times;
  if (freq === 'custom') {
    const raw = document.getElementById('medCustomTimes').value;
    times = raw.split(',').map(t => t.trim()).filter(t => /^\d{1,2}:\d{2}$/.test(t));
    if (!times.length) { showToast('Enter valid custom times (HH:MM)', 'warning'); return; }
  } else {
    times = FREQ_TIMES[freq];
  }
  const meds = loadData('medicines', []);
  const newMed = { id: Date.now(), name, dosage: dose, freq, times, startDate: start, endDate: end, food, notes, taken: {}, createdAt: new Date().toISOString() };
  meds.push(newMed);
  saveData('medicines', meds);
  renderMedicineList();
  clearMedForm();
  showToast(`Reminder set for ${name}`, 'success');
  scheduleNextCheck();
};
 
function clearMedForm() {
  ['medName','medDose','medStart','medEnd','medNotes','medCustomTimes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('medFreq').value = 'once';
  document.getElementById('medFood').value = 'before';
  document.getElementById('customTimeGroup').style.display = 'none';
}
 
// Toggle custom time input
document.addEventListener('DOMContentLoaded', () => {
  const freqSel = document.getElementById('medFreq');
  freqSel?.addEventListener('change', () => {
    document.getElementById('customTimeGroup').style.display = freqSel.value === 'custom' ? 'block' : 'none';
  });
  // Set default dates
  const today = getTodayStr();
  const endDate = new Date(); endDate.setDate(endDate.getDate() + 30);
  const endStr = `${endDate.getFullYear()}-${String(endDate.getMonth()+1).padStart(2,'0')}-${String(endDate.getDate()).padStart(2,'0')}`;
  document.getElementById('medStart').value = today;
  document.getElementById('medEnd').value   = endStr;
  renderMedicineList();
  scheduleNextCheck();
});
 
// ── Render Medicine List ──────────────────────────────
function renderMedicineList() {
  const container = document.getElementById('medicineList');
  if (!container) return;
  const meds = loadData('medicines', []);
  if (!meds.length) {
    container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-pills"></i><p>No reminders added yet. Add your first medicine reminder!</p></div>`;
    return;
  }
  const today = getTodayStr();
  container.innerHTML = meds.map(med => {
    const todayKey = today;
    const totalDoses = med.times.length;
    const takenToday = (med.taken[todayKey] || []).length;
    const pct = Math.round((takenToday / totalDoses) * 100);
    const foodText = { before: '🍽️ Before meals', after: '🍴 After meals', any: '⏰ Anytime' }[med.food];
    const daysLeft = med.endDate ? Math.max(0, Math.round((new Date(med.endDate) - new Date()) / 86400000)) : null;
    return `
      <div class="med-card">
        <div class="med-card-header">
          <div class="med-card-icon"><i class="fa-solid fa-capsules"></i></div>
          <div class="med-card-title">
            <strong>${med.name}</strong>
            <span>${med.dosage} · ${freqLabel(med.freq)}</span>
          </div>
        </div>
        <div class="med-schedule">
          ${med.times.map(t => {
            const taken = (med.taken[todayKey] || []).includes(t);
            return `<span class="med-time-chip" style="${taken ? 'background:rgba(52,211,153,0.15);color:#34d399;border-color:rgba(52,211,153,0.3)' : ''}" onclick="markTaken(${med.id},'${t}')" title="Click to mark taken">${formatHHMM12(t)} ${taken ? '✓' : ''}</span>`;
          }).join('')}
        </div>
        <div class="med-food-note"><i class="fa-solid fa-utensils"></i> ${foodText}</div>
        ${med.notes ? `<div class="med-food-note" style="margin-top:4px"><i class="fa-solid fa-note-sticky" style="color:var(--violet)"></i> ${med.notes}</div>` : ''}
        ${daysLeft !== null ? `<div class="med-food-note" style="margin-top:4px"><i class="fa-solid fa-calendar-days" style="color:var(--teal)"></i> ${daysLeft} days remaining (until ${formatDate(med.endDate)})</div>` : ''}
        <div class="med-progress">
          <div class="med-progress-bar"><div class="med-progress-fill" style="width:${pct}%"></div></div>
          <div class="med-progress-label">${takenToday}/${totalDoses} doses taken today</div>
        </div>
        <button class="med-delete-btn" onclick="deleteMedicine(${med.id})"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
  }).join('');
}
 
window.markTaken = function(id, time) {
  const meds = loadData('medicines', []);
  const med  = meds.find(m => m.id === id);
  if (!med) return;
  const today = getTodayStr();
  if (!med.taken[today]) med.taken[today] = [];
  if (!med.taken[today].includes(time)) {
    med.taken[today].push(time);
    showToast(`✓ ${med.name} marked as taken at ${formatHHMM12(time)}`, 'success');
  } else {
    med.taken[today] = med.taken[today].filter(t => t !== time);
    showToast(`${med.name} unmarked`, 'info');
  }
  saveData('medicines', meds);
  renderMedicineList();
};
 
window.deleteMedicine = function(id) {
  let meds = loadData('medicines', []);
  meds = meds.filter(m => m.id !== id);
  saveData('medicines', meds);
  renderMedicineList();
  showToast('Reminder deleted', 'info');
};
 
// ── Alarm System ──────────────────────────────────────
function scheduleNextCheck() {
  if (medCheckInterval) clearInterval(medCheckInterval);
  checkMedicineAlarms();
  medCheckInterval = setInterval(checkMedicineAlarms, 60000); // check every minute
}
 
function checkMedicineAlarms() {
  const meds  = loadData('medicines', []);
  const now   = new Date();
  const today = getTodayStr();
  const nowH  = now.getHours();
  const nowM  = now.getMinutes();
  meds.forEach(med => {
    if (!isActiveMed(med, today)) return;
    med.times.forEach(t => {
      const [h, m] = t.split(':').map(Number);
      const takenToday = med.taken[today] || [];
      if (takenToday.includes(t)) return;
      if (nowH === h && nowM === m) {
        triggerAlarm(med, t);
      }
    });
  });
}
 
function isActiveMed(med, today) {
  return (!med.startDate || med.startDate <= today) && (!med.endDate || med.endDate >= today);
}
 
function triggerAlarm(med, time) {
  const overlay = document.getElementById('medAlarm');
  document.getElementById('alarmMedName').textContent = `💊 ${med.name} — ${med.dosage}`;
  document.getElementById('alarmMedDetails').textContent = `Time: ${formatHHMM12(time)} · ${({ before: 'Before meals', after: 'After meals', any: 'Anytime' }[med.food])}${med.notes ? ' · ' + med.notes : ''}`;
  overlay.style.display = 'grid';
  overlay.dataset.medId   = med.id;
  overlay.dataset.medTime = time;
  showToast(`Medicine Reminder: ${med.name}`, 'warning', 8000);
  // Try browser notification
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(`💊 MediCore Reminder`, { body: `Take ${med.name} (${med.dosage}) now`, icon: '/favicon.ico' });
  } else if ('Notification' in window && Notification.permission !== 'denied') {
    Notification.requestPermission();
  }
}
 
window.dismissAlarm = function(action) {
  const overlay = document.getElementById('medAlarm');
  const id   = parseInt(overlay.dataset.medId);
  const time = overlay.dataset.medTime;
  if (action === 'taken') {
    markTaken(id, time);
    showToast('Great job! Medicine marked as taken ✓', 'success');
  } else if (action === 'snooze') {
    showToast('Snoozed for 10 minutes', 'info');
    if (snoozeTimer) clearTimeout(snoozeTimer);
    snoozeTimer = setTimeout(() => {
      const meds = loadData('medicines', []);
      const med  = meds.find(m => m.id === id);
      if (med) triggerAlarm(med, time);
    }, 600000);
  } else {
    showToast('Dose skipped', 'warning');
  }
  overlay.style.display = 'none';
};
 
// ── Helpers ───────────────────────────────────────────
function freqLabel(f) {
  return { once: 'Once daily', twice: 'Twice daily', thrice: '3x daily', custom: 'Custom' }[f] || f;
}
function formatHHMM12(t) {
  const [h, m] = t.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${h%12||12}:${String(m).padStart(2,'0')} ${ap}`;
}
 
// Re-render on navigation
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    if (item.dataset.page === 'medicine') setTimeout(renderMedicineList, 100);
  });
});
 