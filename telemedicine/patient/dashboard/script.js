import { getData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['patient']);
    const user = window.getUser();
    if (!user) return;
    
    document.getElementById('topbar-user-name').innerText = user.name;
    document.getElementById('welcome-name').innerText = user.name.split(' ')[0];

    const allAppointments = await getData('appointments');
    const myAppointments = allAppointments.filter(app => String(app.patientId) === String(user.id));
    
    document.getElementById('stat-total').innerText = myAppointments.length;
    document.getElementById('stat-upcoming').innerText = myAppointments.filter(a => a.status === 'scheduled' || a.status === 'confirmed').length;
    
    const records = await getData('records');
    document.getElementById('stat-records').innerText = records.filter(r => String(r.patientId) === String(user.id)).length;

    const list = document.getElementById('recent-appointments');
    const recent = myAppointments.sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
    
    if (recent.length === 0) {
        list.innerHTML = `<p style="color:var(--text-muted); padding: 1rem;">No recent appointments.</p>`;
        return;
    }

    const allDoctors = await getData('doctors');

    recent.forEach(app => {
        const doc = allDoctors.find(d => String(d.id) === String(app.doctorId));
        const div = document.createElement('div');
        div.style.padding = '1.2rem 1rem';
        div.style.borderBottom = '1px solid var(--border)';
        div.style.display = 'flex';
        div.style.justifyContent = 'space-between';
        div.style.alignItems = 'center';
        
        let statusClass = 'badge-warning';
        if(app.status === 'completed') statusClass = 'badge-success';
        if(app.status === 'cancelled') statusClass = 'badge-danger';
        if(app.status === 'confirmed') statusClass = 'badge-primary';

        div.innerHTML = `<div><strong>${app.date}</strong> <span style="color:var(--text-muted); font-size:0.9rem;">with ${doc ? doc.name : 'Unknown Dr'}</span></div> <span class="badge ${statusClass}">${app.status}</span>`;
        list.appendChild(div);
    });
});
