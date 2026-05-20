import { getData, saveData } from './api.js';

/* ---------- Utilities ---------- */

window.showToast = function(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) {
        const div = document.createElement('div');
        div.id = 'toast-container';
        document.body.appendChild(div);
    }
    
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.style.padding = '1rem 1.5rem';
    toast.innerText = message;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* ---------- Authentication Handlers ---------- */

window.getUser = function() {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
        return JSON.parse(userStr);
    }
    return null;
}

window.getBasePath = function() {
    const path = window.location.pathname;
    const index = path.indexOf('/telemedicine');
    if (index !== -1) {
        return path.substring(0, index) + '/telemedicine';
    }
    return ''; // fallback
}

window.checkAuth = function(allowedRoles = []) {
    const user = window.getUser();
    const basePath = window.getBasePath();
    
    if (!user) {
        window.location.href = basePath + '/login/login.html';
        return;
    }
    
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        // Redirect to appropriate dashboard based on role
        if (user.role === 'patient') window.location.href = basePath + '/patient/dashboard/index.html';
        else if (user.role === 'doctor') window.location.href = basePath + '/doctor/dashboard/index.html';
        else if (user.role === 'admin') window.location.href = basePath + '/admin/dashboard/index.html';
    }

    // Set user info in topbar if it exists and generate Avatar
    const userNameEl = document.getElementById('topbar-user-name');
    if (userNameEl) {
        const nameToUse = user.name || 'User';
        const initials = nameToUse.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        userNameEl.parentElement.style.display = 'flex';
        userNameEl.parentElement.style.alignItems = 'center';
        userNameEl.parentElement.innerHTML = `
            <span id="topbar-user-name" style="font-weight: 500;">${nameToUse}</span>
            <div class="avatar" style="width: 42px; height: 42px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--primary-light)); color: white; display: inline-flex; align-items: center; justify-content: center; font-size: 1.1rem; font-weight: bold; margin-left:12px; box-shadow: var(--shadow-sm);">${initials}</div>
        `;
    }
}

window.logout = function() {
    localStorage.removeItem('currentUser');
    window.location.href = window.getBasePath() + '/login/login.html';
}

/* ---------- Data Initializers ---------- */
window.initDummyData = async function() {
    // Seed professional doctors if the table is empty
    const doctors = await getData('doctors');
    if (doctors.length === 0) {
        const seedDoctors = [
            { name: "Dr. Arjun Mehta", specialty: "Cardiologist", experience: "15 yrs", email: "arjun.mehta@telecare.in" },
            { name: "Dr. Priya Sharma", specialty: "Neurologist", experience: "12 yrs", email: "priya.sharma@telecare.in" },
            { name: "Dr. Rohan Gupta", specialty: "Dermatologist", experience: "8 yrs", email: "rohan.gupta@telecare.in" },
            { name: "Dr. Sneha Iyer", specialty: "Pediatrician", experience: "10 yrs", email: "sneha.iyer@telecare.in" },
            { name: "Dr. Vikram Singh", specialty: "General Physician", experience: "20 yrs", email: "vikram.singh@telecare.in" },
            { name: "Dr. Kavitha Nair", specialty: "Orthopedic", experience: "14 yrs", email: "kavitha.nair@telecare.in" }
        ];
        await saveData('doctors', seedDoctors);
        console.log("✅ Seeded 6 professional doctors into Supabase.");
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await window.initDummyData();
    
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.logout();
        });
    }
});
