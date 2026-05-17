/* ══════════════════════════════════════
   MEDICORE AI — PHP BACKEND CONNECTOR
   File: frontend/api.js
   Connects frontend to XAMPP PHP backend
   ══════════════════════════════════════ */

// ── Base URL for your XAMPP server ────────────────────
// Change this if your XAMPP uses a different port or folder name
const API_BASE = 'http://localhost/medicore/api';

// ── Generic API Fetch Helper ──────────────────────────
async function apiCall(endpoint, method = 'GET', body = null, params = {}) {
    // Build query string
    const qs = Object.keys(params).length
        ? '?' + new URLSearchParams(params).toString()
        : '';

    const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body && method !== 'GET') {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_BASE}/${endpoint}${qs}`, options);
        const json     = await response.json();
        if (!json.success) {
            throw new Error(json.error || 'API Error');
        }
        return json.data;
    } catch (err) {
        console.warn(`[MediCore API] ${method} ${endpoint} failed:`, err.message);
        throw err;
    }
}

// ══════════════════════════════════════════════════════
// DOCTORS API
// ══════════════════════════════════════════════════════
const DoctorsAPI = {
    getAll:         (spec = '')   => apiCall('doctors.php', 'GET', null, spec ? { spec } : {}),
    getAvailable:   ()            => apiCall('doctors.php', 'GET', null, { action: 'available' }),
    getById:        (id)          => apiCall('doctors.php', 'GET', null, { id }),
    getSpecs:       ()            => apiCall('doctors.php', 'GET', null, { action: 'specializations' }),
    updateStatus:   (id, avail)   => apiCall('doctors.php', 'PATCH', { availability: avail }, { id }),
};

// ══════════════════════════════════════════════════════
// PATIENTS API
// ══════════════════════════════════════════════════════
const PatientsAPI = {
    getAll:    (search = '')  => apiCall('patients.php', 'GET', null, search ? { search } : {}),
    getById:   (id)           => apiCall('patients.php', 'GET', null, { id }),
    create:    (data)         => apiCall('patients.php', 'POST', data),
    update:    (id, data)     => apiCall('patients.php', 'PUT', data, { id }),
    delete:    (id)           => apiCall('patients.php', 'DELETE', null, { id }),
};

// ══════════════════════════════════════════════════════
// APPOINTMENTS API
// ══════════════════════════════════════════════════════
const AppointmentsAPI = {
    getAll:    ()             => apiCall('appointments.php'),
    getToday:  ()             => apiCall('appointments.php', 'GET', null, { action: 'today' }),
    getByDate: (date)         => apiCall('appointments.php', 'GET', null, { date }),
    getByPatient: (name)      => apiCall('appointments.php', 'GET', null, { patient: name }),
    book:      (data)         => apiCall('appointments.php', 'POST', data),
    cancel:    (id)           => apiCall('appointments.php', 'PATCH', { status: 'cancelled' }, { id }),
    complete:  (id)           => apiCall('appointments.php', 'PATCH', { status: 'completed' }, { id }),
};

// ══════════════════════════════════════════════════════
// QUEUE API
// ══════════════════════════════════════════════════════
const QueueAPI = {
    getAll:        ()          => apiCall('queue.php'),
    getDeptSummary:()          => apiCall('queue.php', 'GET', null, { action: 'all-departments' }),
    getByDept:     (dept)      => apiCall('queue.php', 'GET', null, { dept }),
    join:          (data)      => apiCall('queue.php', 'POST', data),
    callNext:      (dept)      => apiCall('queue.php', 'PATCH', {}, { action: 'call-next', dept }),
    updateStatus:  (id, status)=> apiCall('queue.php', 'PATCH', { status }, { id }),
    remove:        (id)        => apiCall('queue.php', 'DELETE', null, { id }),
};

// ══════════════════════════════════════════════════════
// MEDICINE API
// ══════════════════════════════════════════════════════
const MedicineAPI = {
    getAll:      (patient = '') => apiCall('medicine.php', 'GET', null, patient ? { patient } : {}),
    getDueNow:   ()             => apiCall('medicine.php', 'GET', null, { action: 'due-now' }),
    create:      (data)         => apiCall('medicine.php', 'POST', data),
    logDose:     (data)         => apiCall('medicine.php', 'POST', data, { action: 'log-dose' }),
    deactivate:  (id)           => apiCall('medicine.php', 'DELETE', null, { id }),
};

// ══════════════════════════════════════════════════════
// CHATBOT API
// ══════════════════════════════════════════════════════
const ChatbotAPI = {
    chat: (messages, sessionId = '', patientName = 'Patient') =>
        apiCall('chatbot.php', 'POST', { messages, session_id: sessionId, patient_name: patientName }),
};

// ══════════════════════════════════════════════════════
// BEDS API
// ══════════════════════════════════════════════════════
const BedsAPI = {
    getAll:      ()        => apiCall('beds.php'),
    getAvailable:()        => apiCall('beds.php', 'GET', null, { action: 'available' }),
    getStats:    ()        => apiCall('beds.php', 'GET', null, { action: 'stats' }),
    assign:      (id, data)=> apiCall('beds.php', 'PATCH', data, { id, action: 'assign' }),
    release:     (id)      => apiCall('beds.php', 'PATCH', {}, { id, action: 'release' }),
};

// ── Health Check ──────────────────────────────────────
async function checkBackendHealth() {
    try {
        const health = await apiCall('health.php');
        console.log('%c✓ Backend Connected', 'color:#34d399;font-weight:bold', health);
        showToast('Backend connected — ' + health.doctor_count + ' doctors loaded', 'success', 3000);
        return true;
    } catch (err) {
        console.warn('%c⚠ Backend offline — using localStorage', 'color:#fbbf24;font-weight:bold');
        showToast('Running in offline mode (localStorage)', 'warning', 4000);
        return false;
    }
}

// ── Auto-check on load ────────────────────────────────
let backendOnline = false;
document.addEventListener('DOMContentLoaded', async () => {
    backendOnline = await checkBackendHealth();
});

// Export flag so other modules can check
window.backendOnline = () => backendOnline;
window.DoctorsAPI     = DoctorsAPI;
window.AppointmentsAPI= AppointmentsAPI;
window.QueueAPI       = QueueAPI;
window.MedicineAPI    = MedicineAPI;
window.ChatbotAPI     = ChatbotAPI;
window.BedsAPI        = BedsAPI;
window.PatientsAPI    = PatientsAPI;