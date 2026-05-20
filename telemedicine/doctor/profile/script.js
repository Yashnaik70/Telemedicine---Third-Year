import { getData, updateData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['doctor']);

    let user = window.getUser();
    if (!user) return;

    const allUsers = await getData('users');
    user = allUsers.find(u => String(u.id) === String(user.id)) || user;

    const staticDoctors = await getData('doctors');
    const myDocProfile = staticDoctors.find(d => d.email === user.email);

    document.getElementById('prof-name').value = user.name || '';
    document.getElementById('prof-email').value = user.email || '';
    
    if (myDocProfile) {
        document.getElementById('prof-spec').value = myDocProfile.specialty || '';
        document.getElementById('prof-exp').value = myDocProfile.experience || '';
    }

    document.getElementById('topbar-user-name').innerText = user.name;

    document.getElementById('doc-profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('prof-name').value.trim();
        const specialty = document.getElementById('prof-spec').value.trim();
        const experience = document.getElementById('prof-exp').value.trim();
        const password = document.getElementById('prof-password').value;

        const newData = { name };
        if (password) newData.password = password;

        if (await updateData('users', user.id, newData)) {
            const updatedUser = { ...user, ...newData };
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            
            if (myDocProfile) {
                await updateData('doctors', myDocProfile.id, { name, specialty, experience });
            }

            window.showToast("Profile updated successfully!", "success");
            document.getElementById('topbar-user-name').innerText = updatedUser.name;
        } else {
            window.showToast("Failed to update profile", "error");
        }
    });
});
