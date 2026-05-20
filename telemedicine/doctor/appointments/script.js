import { getData, updateData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['doctor']);
    const user = window.getUser();
    if (!user) return;
    document.getElementById('topbar-user-name').innerText = user.name;

    const tableBody = document.getElementById('appointments-table');

    const doctors = await getData('doctors');
    const myDocProfile = doctors.find(d => d.email === user.email);
    const docId = myDocProfile ? myDocProfile.id : null;

    window.updateAppStatus = async function(id, newStatus) {
        if(confirm(`Mark appointment as ${newStatus}?`)) {
            const success = await updateData('appointments', id, { status: newStatus });
            if (success) {
                window.showToast(`Appointment ${newStatus}`, "success");
                await renderAppointments();
            } else {
                window.showToast("Failed to update", "error");
            }
        }
    };
    
    window.joinVideoCall = function(patientName) {
        window.showToast(`Connecting to ${patientName}...`, "info");
        setTimeout(() => {
            window.location.href = '../videocall/index.html?patient=' + encodeURIComponent(patientName);
        }, 1000);
    };

    async function renderAppointments() {
        tableBody.innerHTML = '';
        const appointments = await getData('appointments');
        const users = await getData('users');
        
        const myApps = appointments.filter(a => String(a.doctorId) === String(docId)).sort((a,b) => new Date(b.date) - new Date(a.date));

        if(myApps.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No appointments found.</td></tr>`;
            return;
        }

        myApps.forEach(app => {
            const patient = users.find(u => String(u.id) === String(app.patientId));
            const tr = document.createElement('tr');
            
            let statusBadge = '';
            if (app.status === 'scheduled') statusBadge = '<span class="badge badge-warning">Scheduled</span>';
            else if (app.status === 'completed') statusBadge = '<span class="badge badge-success">Completed</span>';
            else if (app.status === 'cancelled') statusBadge = '<span class="badge badge-danger">Cancelled</span>';
            else if (app.status === 'confirmed') statusBadge = '<span class="badge badge-primary">Confirmed</span>';

            let actionBtns = '';
            if (app.status === 'scheduled') {
                actionBtns = `
                    <button class="btn" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" onclick="updateAppStatus(${app.id}, 'confirmed')"><i class="fas fa-check"></i> Confirm</button>
                    <button class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" onclick="updateAppStatus(${app.id}, 'cancelled')"><i class="fas fa-times"></i></button>
                `;
            } else if (app.status === 'confirmed') {
                 actionBtns = `
                    <button class="btn" style="padding: 0.3rem 0.6rem; font-size: 0.85rem; margin-right:5px;" onclick="joinVideoCall('${patient ? patient.name : 'Patient'}')"><i class="fas fa-video"></i> Call</button>
                    <button class="btn" style="padding: 0.3rem 0.6rem; background: var(--success); color: white; font-size: 0.85rem;" onclick="updateAppStatus(${app.id}, 'completed')"><i class="fas fa-check-double"></i> Done</button>
                `;
            } else {
                actionBtns = `<span style="color:var(--text-muted); font-size:0.85rem;">No actions</span>`;
            }

            tr.innerHTML = `
                <td><strong>${app.date}</strong></td>
                <td>${app.time}</td>
                <td>${patient ? patient.name : 'Unknown'}</td>
                <td>${statusBadge}</td>
                <td>${actionBtns}</td>
            `;
            tableBody.appendChild(tr);
        });
    }

    await renderAppointments();
});
