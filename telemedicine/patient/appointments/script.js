import { getData, updateData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['patient']);
    const user = window.getUser();
    if (!user) return;
    document.getElementById('topbar-user-name').innerText = user.name;

    const tableBody = document.getElementById('appointments-table');

    window.cancelAppointment = async function(id) {
        if(confirm("Are you sure you want to cancel this appointment?")) {
            const success = await updateData('appointments', id, { status: 'cancelled' });
            if (success) {
                window.showToast("Appointment cancelled", "success");
                await renderAppointments();
            } else {
                window.showToast("Failed to cancel", "error");
            }
        }
    };
    
    window.joinVideoCall = function(docName) {
        window.showToast(`Connecting to ${docName}...`, "info");
        setTimeout(() => {
            window.location.href = '../videocall/index.html?doc=' + encodeURIComponent(docName);
        }, 1000);
    };

    async function renderAppointments() {
        tableBody.innerHTML = '';
        const appointments = await getData('appointments');
        const doctors = await getData('doctors');
        
        const myApps = appointments.filter(a => String(a.patientId) === String(user.id)).sort((a,b) => new Date(b.date) - new Date(a.date));

        if(myApps.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No appointments found.</td></tr>`;
            return;
        }

        myApps.forEach(app => {
            const doc = doctors.find(d => String(d.id) === String(app.doctorId));
            const tr = document.createElement('tr');
            
            let statusBadge = '';
            if (app.status === 'scheduled') statusBadge = '<span class="badge badge-warning">Scheduled</span>';
            else if (app.status === 'completed') statusBadge = '<span class="badge badge-success">Completed</span>';
            else if (app.status === 'cancelled') statusBadge = '<span class="badge badge-danger">Cancelled</span>';
            else if (app.status === 'confirmed') statusBadge = '<span class="badge badge-primary">Confirmed</span>';

            let actionBtns = '';
            if (app.status === 'scheduled') {
                actionBtns = `
                    <span class="badge badge-warning" style="margin-right:8px;"><i class="fas fa-hourglass-half"></i> Awaiting Confirmation</span>
                    <button class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" onclick="cancelAppointment(${app.id})"><i class="fas fa-times"></i></button>
                `;
            } else if (app.status === 'confirmed') {
                actionBtns = `
                    <button class="btn" style="padding: 0.3rem 0.6rem; font-size: 0.85rem; margin-right: 5px;" onclick="joinVideoCall('${doc ? doc.name : 'Doctor'}')"><i class="fas fa-video"></i> Join Call</button>
                    <button class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" onclick="cancelAppointment(${app.id})"><i class="fas fa-times"></i></button>
                `;
            } else {
                actionBtns = `<span style="color:var(--text-muted); font-size:0.85rem;">No actions</span>`;
            }

            tr.innerHTML = `
                <td><strong>${app.date}</strong></td>
                <td>${app.time}</td>
                <td>Dr. ${doc ? doc.name.replace('Dr. ', '') : 'Unknown'}</td>
                <td>${statusBadge}</td>
                <td>${actionBtns}</td>
            `;
            tableBody.appendChild(tr);
        });
    }

    await renderAppointments();
});
