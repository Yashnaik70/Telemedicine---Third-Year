import { getData, updateData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['doctor']);
    const user = window.getUser();
    if (!user) return;

    document.getElementById('welcome-name').innerText = user.name.split(' ')[0];

    const doctors = await getData('doctors');
    const myDocProfile = doctors.find(d => d.email === user.email);
    const docId = myDocProfile ? myDocProfile.id : null;

    const allAppointments = await getData('appointments');
    const myAppointments = allAppointments.filter(app => String(app.doctorId) === String(docId));
    const allUsers = await getData('users');
    const prescriptions = await getData('prescriptions');

    // Calculate date ranges
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const yesterday = new Date(now - 86400000).toISOString().split('T')[0];
    const fiveDaysAgo = new Date(now - 5 * 86400000).toISOString().split('T')[0];
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()).toISOString().split('T')[0];

    const completedApps = myAppointments.filter(a => a.status === 'completed');
    const todayCount = completedApps.filter(a => a.date === today).length;
    const todayAll = myAppointments.filter(a => a.date === today && a.status !== 'cancelled').length;

    document.getElementById('stat-today').innerText = todayAll;
    document.getElementById('stat-total').innerText = myAppointments.length;
    document.getElementById('stat-prescriptions').innerText = prescriptions.filter(p => String(p.doctorId) === String(docId)).length;

    // === PDF Export - Patient Report ===
    window.exportReport = function() {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();
        const w = pdf.internal.pageSize.getWidth();

        // Header
        pdf.setFillColor(13, 148, 136);
        pdf.rect(0, 0, w, 35, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(22);
        pdf.setFont('helvetica', 'bold');
        pdf.text('TeleCare - Doctor Report', 15, 18);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 15, 27);
        pdf.text(user.name, w - 15, 18, { align: 'right' });
        pdf.text(myDocProfile ? myDocProfile.specialty : '', w - 15, 27, { align: 'right' });

        let y = 50;
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Patient Attendance Summary', 15, y);

        y += 12;
        const stats = [
            ['Today', todayCount],
            ['Yesterday', completedApps.filter(a => a.date === yesterday).length],
            ['Last 5 Days', completedApps.filter(a => a.date >= fiveDaysAgo).length],
            ['Last 1 Month', completedApps.filter(a => a.date >= oneMonthAgo).length],
            ['Total Attended', completedApps.length],
            ['Total Appointments', myAppointments.length],
            ['Prescriptions Written', prescriptions.filter(p => String(p.doctorId) === String(docId)).length],
        ];

        // Table header
        pdf.setFillColor(240, 253, 250);
        pdf.rect(15, y - 4, w - 30, 10, 'F');
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 116, 139);
        pdf.text('METRIC', 20, y + 3);
        pdf.text('COUNT', w - 50, y + 3);
        y += 12;

        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        stats.forEach(([label, count]) => {
            pdf.text(label, 20, y);
            pdf.text(String(count), w - 50, y);
            pdf.setDrawColor(226, 232, 240);
            pdf.line(15, y + 3, w - 15, y + 3);
            y += 10;
        });

        // Patient List
        y += 10;
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Patient List', 15, y);
        y += 10;

        pdf.setFillColor(240, 253, 250);
        pdf.rect(15, y - 4, w - 30, 10, 'F');
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 116, 139);
        pdf.text('PATIENT', 20, y + 3);
        pdf.text('DATE', 90, y + 3);
        pdf.text('REASON', 120, y + 3);
        pdf.text('STATUS', 170, y + 3);
        y += 12;

        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        myAppointments.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 20).forEach(app => {
            if (y > 270) { pdf.addPage(); y = 20; }
            const patient = allUsers.find(u => String(u.id) === String(app.patientId));
            pdf.text(patient ? patient.name.substring(0, 25) : 'Unknown', 20, y);
            pdf.text(app.date, 90, y);
            pdf.text((app.reason || '—').substring(0, 20), 120, y);
            pdf.text(app.status, 170, y);
            y += 8;
        });

        // Footer
        const pageH = pdf.internal.pageSize.getHeight();
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text('TeleCare Telemedicine Platform - Computer Generated Report', w / 2, pageH - 10, { align: 'center' });

        pdf.save(`Doctor_Report_${user.name.replace(/\s/g, '_')}_${today}.pdf`);
        window.showToast("Report downloaded!", "success");
    };

    // === Update Appointment Status ===
    window.updateAppStatus = async function(id, newStatus) {
        if (confirm(`Mark appointment as ${newStatus}?`)) {
            const success = await updateData('appointments', id, { status: newStatus });
            if (success) {
                window.showToast(`Appointment ${newStatus}`, "success");
                location.reload();
            }
        }
    };

    // === Render Appointments Table ===
    const list = document.getElementById('today-appointments');
    const sortedApps = myAppointments.filter(a => a.status !== 'cancelled').sort((a, b) => new Date(b.date) - new Date(a.date));

    if (sortedApps.length === 0) {
        list.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:2rem;">No appointments yet.</td></tr>`;
        return;
    }

    sortedApps.forEach(app => {
        const patient = allUsers.find(u => String(u.id) === String(app.patientId));
        const tr = document.createElement('tr');

        let statusBadge = '';
        if (app.status === 'scheduled') statusBadge = '<span class="badge badge-warning">Scheduled</span>';
        else if (app.status === 'completed') statusBadge = '<span class="badge badge-success">Completed</span>';
        else if (app.status === 'confirmed') statusBadge = '<span class="badge badge-primary">Confirmed</span>';

        let actionBtns = '';
        if (app.status === 'scheduled') {
            actionBtns = `
                <button class="btn" style="padding:0.3rem 0.6rem; font-size:0.8rem; margin-right:4px;" onclick="updateAppStatus(${app.id}, 'confirmed')"><i class="fas fa-check"></i> Confirm</button>
                <button class="btn btn-danger" style="padding:0.3rem 0.6rem; font-size:0.8rem;" onclick="updateAppStatus(${app.id}, 'cancelled')"><i class="fas fa-times"></i></button>
            `;
        } else if (app.status === 'confirmed') {
            actionBtns = `
                <button class="btn" style="padding:0.3rem 0.6rem; font-size:0.8rem;" onclick="updateAppStatus(${app.id}, 'completed')"><i class="fas fa-check-double"></i> Done</button>
            `;
        } else {
            actionBtns = `<span style="color:var(--text-muted); font-size:0.8rem;">—</span>`;
        }

        tr.innerHTML = `
            <td><strong>${app.date}</strong></td>
            <td>${app.time}</td>
            <td>${patient ? patient.name : 'Unknown'}</td>
            <td style="max-width:200px; overflow:hidden; text-overflow:ellipsis;">${app.reason || '—'}</td>
            <td>${statusBadge}</td>
            <td>${actionBtns}</td>
        `;
        list.appendChild(tr);
    });
});
