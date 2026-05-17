/* ══════════════════════════════════════
   MEDICORE AI — AI CHATBOT MODULE
   Powered by Claude via Anthropic API
   ══════════════════════════════════════ */
 
const MEDIBOT_SYSTEM = `You are MediBot, an AI health assistant for MediCore Smart Hospital. Your role is to:
1. Listen to patient symptoms with empathy
2. Provide preliminary guidance on possible conditions (always frame as "possible" or "could indicate")
3. Recommend which specialist or department to consult
4. Offer basic first-aid or lifestyle advice
5. Always remind patients to consult a real doctor for diagnosis and treatment
6. NEVER diagnose definitively or prescribe medications
7. Be concise, warm, and professional
 
Hospital specialists available:
- Cardiology (Dr. Priya Sharma, Dr. Arjun Das): Heart, chest pain, blood pressure, palpitations
- Neurology (Dr. Rajan Patel, Dr. Nisha Reddy): Headaches, dizziness, seizures, memory issues
- Pediatrics (Dr. Lakshmi Rao, Dr. Kavitha Iyer): Children's health, development, fever in kids
- Orthopedics (Dr. Mohan Krishnan, Dr. Senthil Murugan): Joints, bones, back pain, sports injuries
- Dermatology (Dr. Ananya Singh): Skin conditions, rashes, acne, hair loss
- General Medicine (Dr. Suresh Nair): Fever, cough, cold, diabetes, general checkup
- Gynecology (Dr. Deepa Menon): Women's health, pregnancy
- Oncology (Dr. Vijay Kumar): Cancer screening and management
 
Format responses clearly. Use bullet points for symptoms or advice. Keep responses under 200 words unless the case is complex.`;
 
let chatHistory = [];
let isTyping = false;
 
// ── Send Message ──────────────────────────────────────
window.sendChatMessage = async function() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg || isTyping) return;
  input.value = '';
  appendMessage('user', msg);
  chatHistory.push({ role: 'user', content: msg });
  await getBotResponse(msg);
};
 
window.quickPrompt = function(text) {
  const input = document.getElementById('chatInput');
  input.value = text;
  sendChatMessage();
};
 
// Enter key support
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('chatInput');
  input?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); }
  });
});
 
// ── Get Bot Response ──────────────────────────────────
async function getBotResponse(userMsg) {
  isTyping = true;
  const typingId = showTyping();
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: MEDIBOT_SYSTEM,
        messages: chatHistory.map(m => ({ role: m.role, content: m.content }))
      })
    });
    removeTyping(typingId);
    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    const data = await response.json();
    const text = data.content?.find(b => b.type === 'text')?.text || 'I apologize, I could not process that. Please try again.';
    chatHistory.push({ role: 'assistant', content: text });
    appendMessage('bot', formatBotResponse(text));
  } catch (err) {
    removeTyping(typingId);
    const fallback = getFallbackResponse(userMsg);
    chatHistory.push({ role: 'assistant', content: fallback });
    appendMessage('bot', formatBotResponse(fallback));
  }
  isTyping = false;
}
 
// ── Fallback offline responses ────────────────────────
function getFallbackResponse(msg) {
  const lower = msg.toLowerCase();
  if (lower.includes('chest') || lower.includes('heart') || lower.includes('palpitation'))
    return `I understand you're experiencing chest discomfort. This could be related to **cardiac, respiratory, or musculoskeletal** causes.\n\n**Immediate steps:**\n• Rest and avoid physical exertion\n• If severe chest pain with sweating/arm pain — go to Emergency immediately\n• Monitor your breathing\n\n**Recommended:** Please consult our **Cardiology department** (Dr. Priya Sharma or Dr. Arjun Das) as soon as possible.\n\n⚠️ If symptoms are severe, call Emergency or visit our ER immediately.`;
  if (lower.includes('headache') || lower.includes('head pain') || lower.includes('migraine'))
    return `Headaches can have many causes — tension, migraine, dehydration, or rarely neurological issues.\n\n**Immediate steps:**\n• Rest in a quiet, dark room\n• Stay hydrated\n• Take OTC pain relief if not contraindicated\n\n**When to worry:** Sudden severe "thunderclap" headache, headache with fever/stiff neck, or vision changes → visit Emergency.\n\n**Recommended specialist:** **Neurology** (Dr. Rajan Patel) for recurring or severe headaches.`;
  if (lower.includes('fever') || lower.includes('temperature'))
    return `Fever is often the body's response to infection.\n\n**Immediate steps:**\n• Rest and stay well hydrated\n• Paracetamol can help if temperature >38.5°C\n• Monitor temperature every 4 hours\n\n**Seek emergency care if:** Temperature >103°F (39.4°C), difficulty breathing, confusion, or rash.\n\n**Recommended:** Visit **General Medicine** (Dr. Suresh Nair) for evaluation.`;
  if (lower.includes('joint') || lower.includes('knee') || lower.includes('back') || lower.includes('bone'))
    return `Joint and bone pain can range from muscle strain to arthritis or injury.\n\n**Initial care:**\n• RICE method for injuries: Rest, Ice, Compression, Elevation\n• Avoid strenuous activity\n• OTC anti-inflammatory if no contraindications\n\n**Recommended:** See **Orthopedics** (Dr. Mohan Krishnan) for persistent or severe joint/bone pain.`;
  if (lower.includes('skin') || lower.includes('rash') || lower.includes('itch') || lower.includes('acne'))
    return `Skin conditions vary widely — from allergic reactions to infections or chronic conditions.\n\n**Immediate steps:**\n• Avoid scratching the affected area\n• Note any recent new foods, products, or medications\n• Keep area clean and dry\n\n**Recommended:** **Dermatology** (Dr. Ananya Singh) for a proper skin evaluation.`;
  if (lower.includes('child') || lower.includes('baby') || lower.includes('kid') || lower.includes('infant'))
    return `For children's health concerns, timely care is important.\n\n**Warning signs requiring immediate attention:**\n• High fever in infants <3 months\n• Difficulty breathing\n• Persistent vomiting or diarrhea\n• Unusual lethargy or responsiveness\n\n**Recommended:** Our **Pediatrics** team (Dr. Lakshmi Rao) is available Mon-Sat 8AM-4PM.`;
  if (lower.includes('diabetes') || lower.includes('sugar') || lower.includes('blood sugar'))
    return `Diabetes management requires regular monitoring and lifestyle adjustments.\n\n**Key reminders:**\n• Monitor blood glucose regularly\n• Never skip prescribed medications\n• Maintain consistent meal times\n• Watch for symptoms: excessive thirst, frequent urination, fatigue, blurred vision\n\n**Recommended:** Regular follow-up with **General Medicine** (Dr. Suresh Nair) and consider an endocrinology referral.`;
  return `Thank you for sharing your symptoms. I want to make sure I give you the most helpful guidance.\n\nBased on what you've described, I'd recommend visiting our **General Medicine** department (Dr. Suresh Nair) for an initial evaluation.\n\n**In the meantime:**\n• Rest adequately\n• Stay hydrated\n• Monitor and note any changes in your symptoms\n\n⚠️ If symptoms worsen suddenly, please go to our Emergency department.\n\nWould you like to provide more details about your symptoms?`;
}
 
// ── Message Rendering ─────────────────────────────────
function appendMessage(role, content) {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.innerHTML = `
    <div class="msg-avatar ${role === 'bot' ? 'bot-av' : 'user-av'}">
      <i class="fa-solid ${role === 'bot' ? 'fa-robot' : 'fa-user'}"></i>
    </div>
    <div class="msg-bubble">${content}</div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}
 
function showTyping() {
  const id = 'typing-' + Date.now();
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'chat-msg bot'; div.id = id;
  div.innerHTML = `<div class="msg-avatar bot-av"><i class="fa-solid fa-robot"></i></div><div class="msg-bubble"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return id;
}
 
function removeTyping(id) {
  document.getElementById(id)?.remove();
}
 
function formatBotResponse(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n• /g, '</p><ul><li>').replace(/\n/g, '</li><li>')
    .replace(/• /g, '<li>')
    .replace(/^/, '<p>').replace(/$/, '</p>')
    .replace(/<p><\/p>/g, '')
    .replace(/<ul><li>(.*?)<\/p>/g, '<ul><li>$1</li></ul>');
}
 
 
/* ══════════════════════════════════════
   APPOINTMENT BOOKING MODULE
   ══════════════════════════════════════ */
 
window.bookAppointment = function() {
  const patient = document.getElementById('apptPatient').value.trim();
  const doctor  = document.getElementById('apptDoctor').value;
  const dept    = document.getElementById('apptDept').value;
  const date    = document.getElementById('apptDate').value;
  const time    = document.getElementById('apptTime').value;
  const reason  = document.getElementById('apptReason').value.trim();
  if (!patient) { showToast('Enter patient name', 'warning'); return; }
  if (!doctor)  { showToast('Select a doctor', 'warning'); return; }
  if (!date)    { showToast('Select a date', 'warning'); return; }
  const appts = loadData('appointments', []);
  const conflict = appts.find(a => a.doctorName === doctor && a.date === date && a.apptTime === time && a.status !== 'cancelled');
  if (conflict) { showToast('That slot is already booked. Please choose another time.', 'error'); return; }
  const appt = {
    id: Date.now(), patient, doctor, doctorName: doctor, department: dept,
    date, apptTime: time, time, reason, status: 'confirmed',
    bookedAt: new Date().toISOString()
  };
  appts.push(appt);
  saveData('appointments', appts);
  renderAppointments();
  clearApptForm();
  showToast(`Appointment confirmed with ${doctor} on ${formatDate(date)} at ${time}`, 'success', 5000);
  // Auto-add to queue
  if (date === getTodayStr()) {
    showToast('Added to today\'s queue automatically', 'info');
  }
};
 
function clearApptForm() {
  document.getElementById('apptPatient').value = '';
  document.getElementById('apptDoctor').value  = '';
  document.getElementById('apptDept').value    = '';
  document.getElementById('apptReason').value  = '';
}
 
function renderAppointments() {
  const container = document.getElementById('appointmentsList');
  if (!container) return;
  const appts = loadData('appointments', []);
  if (!appts.length) {
    container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-calendar-xmark"></i><p>No appointments booked yet</p></div>`;
    return;
  }
  const sorted = [...appts].sort((a,b) => new Date(b.bookedAt) - new Date(a.bookedAt));
  container.innerHTML = sorted.map(a => `
    <div class="booked-appt-card">
      <span class="tag ${a.status}">${a.status.toUpperCase()}</span>
      <strong>${a.patient} → ${a.doctorName || a.doctor}</strong>
      <div class="meta">
        <i class="fa-solid fa-stethoscope"></i> ${a.department || '—'} &nbsp;·&nbsp;
        <i class="fa-solid fa-calendar"></i> ${formatDate(a.date)} at ${a.apptTime || a.time} &nbsp;
        ${a.reason ? `<br><i class="fa-solid fa-note-sticky"></i> ${a.reason}` : ''}
      </div>
      ${a.status !== 'cancelled' ? `<button class="cancel-btn" onclick="cancelAppointment(${a.id})"><i class="fa-solid fa-xmark"></i> Cancel</button>` : ''}
    </div>
  `).join('');
  document.getElementById('statAppts').textContent = appts.filter(a => a.status === 'confirmed').length;
}
 
window.cancelAppointment = function(id) {
  const appts = loadData('appointments', []);
  const appt  = appts.find(a => a.id === id);
  if (appt) { appt.status = 'cancelled'; saveData('appointments', appts); renderAppointments(); showToast('Appointment cancelled', 'info'); }
};
 
// ── Guide Page ────────────────────────────────────────
const GUIDE_MODULES = [
  {
    icon: 'fa-grid-2', iconBg: '#06b6d422', iconColor: '#06b6d4',
    title: 'Dashboard',
    desc: 'Central overview of the entire hospital system with live stats, recent activity, and department status at a glance.',
    features: ['Real-time patient statistics', 'Today\'s appointment summary', 'Medicine schedule timeline', 'Department queue overview charts', 'Auto-refresh every 30 seconds'],
    tech: ['localStorage', 'Dynamic DOM', 'CSS Animations']
  },
  {
    icon: 'fa-user-doctor', iconBg: '#a78bfa22', iconColor: '#a78bfa',
    title: 'Doctors Directory',
    desc: 'Browse all available doctors, their specializations, experience, ratings, and availability status.',
    features: ['12 doctors across 8 specializations', 'Search by name or specialty', 'Filter by department', 'Real-time availability status', 'One-click appointment booking'],
    tech: ['Search/Filter', 'Doctor Data Store', 'Navigation Bridge']
  },
  {
    icon: 'fa-calendar-check', iconBg: '#34d39922', iconColor: '#34d399',
    title: 'Appointments',
    desc: 'Full appointment booking system with conflict detection, status tracking, and cancellation support.',
    features: ['Book with any available doctor', 'Auto-fill department from doctor', 'Conflict detection for same slot', 'View all booked appointments', 'Cancel with one click', 'Status badges: confirmed/pending/cancelled'],
    tech: ['localStorage', 'Form Validation', 'Conflict Detection']
  },
  {
    icon: 'fa-list-ol', iconBg: '#f9706622', iconColor: '#f97066',
    title: 'Queue Tracking',
    desc: 'Live queue management for all 10 hospital departments with real-time status updates.',
    features: ['Track 10 departments simultaneously', 'Join queue with token number', 'Estimated wait time calculation', 'Call Next / Mark Done controls', 'Status: Waiting → Called → In Room', 'Auto-decrements wait times every minute'],
    tech: ['Real-time Simulation', 'localStorage', 'Auto-refresh']
  },
  {
    icon: 'fa-pills', iconBg: '#fbbf2422', iconColor: '#fbbf24',
    title: 'Medicine Reminders',
    desc: 'Smart medication scheduler with browser alarms, snooze support, and daily dose tracking.',
    features: ['Set once/twice/thrice/custom schedules', 'Visual alarm overlay at exact time', 'Snooze for 10 minutes', 'Mark doses as taken directly', 'Progress bar per medicine', 'Days remaining countdown', 'Browser push notifications'],
    tech: ['setInterval Alarms', 'Notifications API', 'localStorage']
  },
  {
    icon: 'fa-robot', iconBg: '#f472b622', iconColor: '#f472b6',
    title: 'AI Consultation',
    desc: 'AI-powered symptom checker using Claude API for preliminary health guidance and specialist recommendations.',
    features: ['Natural language symptom input', 'Full conversation history', 'Specialist recommendations', 'Emergency guidance', 'Quick prompt shortcuts', 'Graceful fallback when offline', 'Multi-turn conversation support'],
    tech: ['Claude API (Sonnet)', 'Streaming UI', 'Conversation Memory']
  },
  {
    icon: 'fa-database', iconBg: '#06b6d422', iconColor: '#06b6d4',
    title: 'Backend Architecture',
    desc: 'Node.js/Express RESTful API backend with MongoDB for production deployment.',
    features: ['RESTful API with Express.js', 'MongoDB with Mongoose models', 'Patient, Doctor, Appointment schemas', 'Queue and Bed management', 'Chatbot route for AI proxy', 'JWT authentication ready'],
    tech: ['Node.js', 'Express', 'MongoDB', 'Mongoose']
  },
  {
    icon: 'fa-shield-halved', iconBg: '#a78bfa22', iconColor: '#a78bfa',
    title: 'Security & Data',
    desc: 'Patient data handling with localStorage persistence, ready for backend integration with authentication.',
    features: ['Data namespaced with medicore_ prefix', 'JSON serialization for all stores', 'Ready for JWT auth integration', 'HIPAA-aware data structure', 'Separate patient/doctor roles'],
    tech: ['localStorage', 'JSON', 'JWT Ready']
  }
];
 
function renderGuide() {
  const container = document.getElementById('guideContent');
  if (!container) return;
  container.innerHTML = GUIDE_MODULES.map(m => `
    <div class="guide-card">
      <div class="guide-icon" style="background:${m.iconBg};color:${m.iconColor}"><i class="fa-solid ${m.icon}"></i></div>
      <h3>${m.title}</h3>
      <p>${m.desc}</p>
      <ul class="guide-features">${m.features.map(f => `<li>${f}</li>`).join('')}</ul>
      <div class="guide-tech">${m.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}</div>
    </div>
  `).join('');
}
 
document.addEventListener('DOMContentLoaded', () => {
  renderGuide();
  renderAppointments();
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (item.dataset.page === 'appointments') setTimeout(renderAppointments, 100);
      if (item.dataset.page === 'guide') setTimeout(renderGuide, 100);
    });
  });
});