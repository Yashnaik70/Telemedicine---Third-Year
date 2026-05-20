import { getData } from '../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    const user = window.getUser();
    if (user) {
        const base = window.getBasePath();
        if (user.role === 'patient') window.location.href = base + '/patient/dashboard/index.html';
        else if (user.role === 'admin') window.location.href = base + '/admin/dashboard/index.html';
        else window.location.href = base + '/doctor/dashboard/index.html';
    }

    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value; // For now, just a dummy check
        
        const users = await getData('users');
        const existingUser = users.find(u => u.email === email && u.password === password);
        
        if (existingUser) {
            localStorage.setItem('currentUser', JSON.stringify(existingUser));
            window.showToast('Login successful! Redirecting...', 'success');
            setTimeout(() => {
                const base = window.getBasePath();
                if (existingUser.role === 'patient') window.location.href = base + '/patient/dashboard/index.html';
                else if (existingUser.role === 'admin') window.location.href = base + '/admin/dashboard/index.html';
                else window.location.href = base + '/doctor/dashboard/index.html';
            }, 1000);
        } else {
            // Check if admin login is triggered (fallback or backdoor for demo)
            if (email === 'admin@tele.com' && password === 'admin') {
                const adminUser = { id: 0, name: 'System Admin', email: 'admin@tele.com', role: 'admin' };
                localStorage.setItem('currentUser', JSON.stringify(adminUser));
                window.showToast('Admin login successful!', 'success');
                setTimeout(() => {
                    window.location.href = window.getBasePath() + '/admin/dashboard/index.html';
                }, 1000);
                return;
            }
            window.showToast('Invalid email or password', 'error');
        }
    });
});
