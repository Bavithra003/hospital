/* ══════════════════════════════════════
   MEDICORE AI — DOCTORS MODULE
   ══════════════════════════════════════ */
 
const DOCTORS = [
  { id:1, name:'Dr. Priya Sharma',    spec:'Cardiology',       exp:'14 yrs', rating:4.9, patients:1240, avail:'available', days:'Mon-Sat', time:'9AM-5PM', about:'Senior Cardiologist with expertise in interventional cardiology and heart failure management.' },
  { id:2, name:'Dr. Rajan Patel',     spec:'Neurology',        exp:'11 yrs', rating:4.8, patients:980,  avail:'available', days:'Mon-Fri', time:'10AM-6PM', about:'Specialist in epilepsy, stroke, and neuro-degenerative conditions.' },
  { id:3, name:'Dr. Lakshmi Rao',     spec:'Pediatrics',       exp:'9 yrs',  rating:4.9, patients:2100, avail:'available', days:'Mon-Sat', time:'8AM-4PM',  about:'Child health specialist focusing on developmental pediatrics and pediatric infectious disease.' },
  { id:4, name:'Dr. Mohan Krishnan',  spec:'Orthopedics',      exp:'16 yrs', rating:4.7, patients:1560, avail:'busy',      days:'Tue-Sat', time:'11AM-7PM', about:'Orthopedic surgeon specializing in joint replacement, sports injuries, and spine care.' },
  { id:5, name:'Dr. Ananya Singh',    spec:'Dermatology',      exp:'8 yrs',  rating:4.8, patients:870,  avail:'available', days:'Mon-Fri', time:'9AM-5PM',  about:'Expert in clinical and cosmetic dermatology, including psoriasis and acne management.' },
  { id:6, name:'Dr. Suresh Nair',     spec:'General Medicine', exp:'20 yrs', rating:4.9, patients:3400, avail:'available', days:'Mon-Sat', time:'8AM-8PM',  about:'Comprehensive general practitioner with deep experience in chronic disease management.' },
  { id:7, name:'Dr. Deepa Menon',     spec:'Gynecology',       exp:'13 yrs', rating:4.9, patients:1890, avail:'offline',   days:'Mon-Fri', time:'9AM-3PM',  about:'OB/GYN with focus on high-risk pregnancies, laparoscopic surgery, and reproductive health.' },
  { id:8, name:'Dr. Vijay Kumar',     spec:'Oncology',         exp:'18 yrs', rating:4.8, patients:720,  avail:'available', days:'Mon-Thu', time:'10AM-4PM', about:'Medical oncologist specializing in chemotherapy, targeted therapy, and cancer care management.' },
  { id:9, name:'Dr. Nisha Reddy',     spec:'Neurology',        exp:'7 yrs',  rating:4.7, patients:540,  avail:'busy',      days:'Wed-Sun', time:'9AM-5PM',  about:'Neurologist with expertise in headache disorders, dementia, and multiple sclerosis.' },
  { id:10,name:'Dr. Arjun Das',       spec:'Cardiology',       exp:'10 yrs', rating:4.8, patients:890,  avail:'available', days:'Mon-Sat', time:'8AM-6PM',  about:'Cardiologist specializing in non-invasive cardiac imaging and preventive cardiology.' },
  { id:11,name:'Dr. Kavitha Iyer',    spec:'Pediatrics',       exp:'6 yrs',  rating:4.6, patients:1100, avail:'available', days:'Tue-Sat', time:'9AM-5PM',  about:'Pediatrician specializing in neonatal care and childhood nutrition.' },
  { id:12,name:'Dr. Senthil Murugan', spec:'Orthopedics',      exp:'12 yrs', rating:4.7, patients:1020, avail:'available', days:'Mon-Fri', time:'9AM-5PM',  about:'Orthopedic specialist in physiotherapy integration and minimally invasive surgery.' },
];
 
const SPEC_COLORS = {
  'Cardiology':      '#f97066',
  'Neurology':       '#a78bfa',
  'Pediatrics':      '#34d399',
  'Orthopedics':     '#fbbf24',
  'Dermatology':     '#f472b6',
  'Gynecology':      '#06b6d4',
  'Oncology':        '#fb923c',
  'General Medicine':'#94a3b8',
};
 
function renderDoctors(filter = '', specFilter = '') {
  const grid = document.getElementById('doctorGrid');
  if (!grid) return;
  let filtered = DOCTORS.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(filter.toLowerCase()) ||
                        d.spec.toLowerCase().includes(filter.toLowerCase());
    const matchSpec   = !specFilter || d.spec === specFilter;
    return matchSearch && matchSpec;
  });
 
  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><i class="fa-solid fa-user-doctor"></i><p>No doctors found</p></div>`;
    return;
  }
 
  const availOrder = { available: 0, busy: 1, offline: 2 };
  filtered.sort((a,b) => availOrder[a.avail] - availOrder[b.avail]);
 
  grid.innerHTML = filtered.map(d => {
    const color = SPEC_COLORS[d.spec] || '#06b6d4';
    const initials = d.name.split(' ').slice(1).map(w=>w[0]).join('').slice(0,2).toUpperCase();
    return `
      <div class="doctor-card" onclick="bookDoctorAppointment(${d.id})">
        <div class="doc-avatar" style="background:linear-gradient(135deg,${color}44,${color}22);color:${color}">${initials}</div>
        <div class="doc-name">${d.name}</div>
        <span class="doc-spec" style="background:${color}22;color:${color}">${d.spec}</span>
        <div class="doc-meta">
          <div class="doc-meta-row"><i class="fa-solid fa-briefcase-medical"></i>${d.exp} experience</div>
          <div class="doc-meta-row"><i class="fa-solid fa-star" style="color:${d.rating>=4.8?'#fbbf24':'#94a3b8'}"></i>${d.rating} · ${d.patients.toLocaleString()} patients</div>
          <div class="doc-meta-row"><i class="fa-solid fa-calendar-days"></i>${d.days}</div>
          <div class="doc-meta-row"><i class="fa-solid fa-clock"></i>${d.time}</div>
        </div>
        <div class="doc-avail">
          <div class="avail-dot ${d.avail}"></div>
          <span style="font-size:12px;color:var(--text-secondary)">${d.avail === 'available' ? 'Available Now' : d.avail === 'busy' ? 'Busy — Book Later' : 'Offline Today'}</span>
        </div>
        <button class="doc-book-btn" onclick="event.stopPropagation();bookDoctorAppointment(${d.id})">
          <i class="fa-solid fa-calendar-plus"></i> Book Appointment
        </button>
      </div>
    `;
  }).join('');
}
 
window.bookDoctorAppointment = function(id) {
  const doc = DOCTORS.find(d => d.id === id);
  if (!doc) return;
  // navigate to appointments page and pre-fill
  document.querySelector('[data-page="appointments"]').click();
  setTimeout(() => {
    const sel = document.getElementById('apptDoctor');
    if (sel) { sel.value = doc.name; sel.dispatchEvent(new Event('change')); }
    showToast(`Booking with ${doc.name}`, 'info');
  }, 300);
};
 
// Populate appointment doctor dropdown
function populateDoctorDropdown() {
  const sel = document.getElementById('apptDoctor');
  if (!sel) return;
  DOCTORS.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.name;
    opt.dataset.dept = d.spec;
    opt.textContent = `${d.name} — ${d.spec}`;
    sel.appendChild(opt);
  });
  sel.addEventListener('change', () => {
    const doc = DOCTORS.find(d => d.name === sel.value);
    const deptInp = document.getElementById('apptDept');
    if (doc && deptInp) deptInp.value = doc.spec;
  });
}
 
// Search & filter events
document.addEventListener('DOMContentLoaded', () => {
  renderDoctors();
  populateDoctorDropdown();
  document.getElementById('doctorSearch')?.addEventListener('input', e => {
    renderDoctors(e.target.value, document.getElementById('specFilter').value);
  });
  document.getElementById('specFilter')?.addEventListener('change', e => {
    renderDoctors(document.getElementById('doctorSearch').value, e.target.value);
  });
});
 
// Export for other modules
window.DOCTORS = DOCTORS;
 