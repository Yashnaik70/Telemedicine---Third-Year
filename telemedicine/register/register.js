// TODO: Replace localStorage with Supabase database
// Example:
// import { createClient } from '@supabase/supabase-js'

import { getData, saveData } from '../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    const user = window.getUser();
    if (user) {
        const base = window.getBasePath();
        if (user.role === 'patient') window.location.href = base + '/patient/dashboard/index.html';
        else if (user.role === 'admin') window.location.href = base + '/admin/dashboard/index.html';
        else window.location.href = base + '/doctor/dashboard/index.html';
    }

    const registerForm = document.getElementById('register-form');
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;
        
        const users = await getData('users');
        
        if (users.find(u => u.email === email)) {
            window.showToast('Email is already registered. Please login.', 'error');
            return;
        }

        const newUser = {
            name,
            email,
            phone,
            password,
            role
        };
        
        const insertedUser = await saveData('users', newUser);

        // If registering as a doctor, also add to the doctors table
        if (role === 'doctor') {
            const specialty = document.getElementById('specialty').value;
            const experience = document.getElementById('experience').value;
            await saveData('doctors', {
                name: name,
                specialty: specialty,
                experience: experience,
                email: email
            });
        }
        
        // Auto-login after registration
        localStorage.setItem('currentUser', JSON.stringify(insertedUser || newUser));
        
        window.showToast('Registration successful! Redirecting...', 'success');
        setTimeout(() => {
            const finalUser = insertedUser || newUser;
            const base = window.getBasePath();
            if (finalUser.role === 'patient') window.location.href = base + '/patient/dashboard/index.html';
            else if (finalUser.role === 'admin') window.location.href = base + '/admin/dashboard/index.html';
            else window.location.href = base + '/doctor/dashboard/index.html';
        }, 1000);
    });
});
