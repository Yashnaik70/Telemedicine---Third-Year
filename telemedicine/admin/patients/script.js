import { getData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['admin']);
    document.getElementById('topbar-user-name').innerText = "Administrator";

    const tableBody = document.getElementById('patients-table');
    const users = await getData('users');
    
    const patients = users.filter(u => u.role === 'patient');

    if (patients.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No patients registered yet.</td></tr>`;
        return;
    }

    patients.forEach(patient => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 500;">${patient.name}</td>
            <td>${patient.email}</td>
            <td>${patient.phone || 'N/A'}</td>
            <td><span class="badge badge-success">Patient</span></td>
        `;
        tableBody.appendChild(tr);
    });
});
