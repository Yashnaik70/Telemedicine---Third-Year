import { updateData, getData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['patient']);
    let user = window.getUser();
    if (!user) return;

    // Instant populate from localStorage
    document.getElementById('prof-name').value = user.name || '';
    document.getElementById('prof-email').value = user.email || '';
    document.getElementById('prof-phone').value = user.phone || '';

    // Set profile header
    const initials = (user.name || 'U').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    document.getElementById('profile-avatar').innerText = initials;
    document.getElementById('profile-display-name').innerText = user.name || 'User';
    document.getElementById('profile-display-email').innerText = user.email || '';

    // Get updated user from DB
    const allUsers = await getData('users');
    const finalUser = allUsers.find(u => String(u.id) === String(user.id)) || user;

    document.getElementById('prof-name').value = finalUser.name || '';
    document.getElementById('prof-email').value = finalUser.email || '';
    document.getElementById('prof-phone').value = finalUser.phone || '';

    // Load stats
    const appointments = await getData('appointments');
    const myApps = appointments.filter(a => String(a.patientId) === String(finalUser.id));
    document.getElementById('stat-appointments').innerText = myApps.length;

    const prescriptions = await getData('prescriptions');
    document.getElementById('stat-rx').innerText = prescriptions.filter(p => String(p.patientId) === String(finalUser.id)).length;

    const records = await getData('records');
    document.getElementById('stat-records').innerText = records.filter(r => String(r.patientId) === String(finalUser.id)).length;

    // Save profile form
    document.getElementById('profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('prof-name').value.trim();
        const phone = document.getElementById('prof-phone').value.trim();
        const password = document.getElementById('prof-password').value;

        const newData = { name, phone };
        if (password) newData.password = password;

        if (await updateData('users', finalUser.id, newData)) {
            const updatedUser = { ...finalUser, ...newData };
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            window.showToast("Profile updated successfully!", "success");

            // Update UI
            const newInitials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
            document.getElementById('profile-avatar').innerText = newInitials;
            document.getElementById('profile-display-name').innerText = name;
        } else {
            window.showToast("Failed to update profile", "error");
        }
    });
});
