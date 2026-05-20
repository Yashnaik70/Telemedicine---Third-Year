import { getData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['admin']);
    document.getElementById('topbar-user-name').innerText = "Administrator";

    const tableBody = document.getElementById('all-appointments-table');
    const appointments = await getData('appointments');
    const users = await getData('users');
    const doctors = await getData('doctors');

    if (appointments.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No appointments booked globally.</td></tr>`;
        return;
    }

    appointments.sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(app => {
        const patient = users.find(u => String(u.id) === String(app.patientId));
        const doctor = doctors.find(d => String(d.id) === String(app.doctorId));
        
        let statusBadge = '';
        if (app.status === 'scheduled') statusBadge = '<span class="badge badge-warning">Pending</span>';
        else if (app.status === 'completed') statusBadge = '<span class="badge badge-success">Completed</span>';
        else if (app.status === 'cancelled') statusBadge = '<span class="badge badge-danger">Cancelled</span>';
        else if (app.status === 'confirmed') statusBadge = '<span class="badge badge-primary">Confirmed</span>';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${app.date}</strong> <span style="color:var(--text-muted); font-size: 0.85rem;">${app.time}</span></td>
            <td>Dr. ${doctor ? doctor.name.replace('Dr. ', '') : 'Unknown'}</td>
            <td>${patient ? patient.name : 'Unknown'}</td>
            <td>${statusBadge}</td>
        `;
        tableBody.appendChild(tr);
    });
});
