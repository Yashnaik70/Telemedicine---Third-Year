import { getData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['admin']);
    document.getElementById('topbar-user-name').innerText = "Administrator";

    const users = await getData('users');
    const doctors = await getData('doctors');
    const appointments = await getData('appointments');
    const prescriptions = await getData('prescriptions');

    const patients = users.filter(u => u.role === 'patient');

    // Stat cards
    document.getElementById('stat-patients').innerText = patients.length;
    document.getElementById('stat-doctors').innerText = doctors.length;
    document.getElementById('stat-appointments').innerText = appointments.length;
    document.getElementById('stat-prescriptions').innerText = prescriptions.length;

    // Date calculations
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const yesterday = new Date(now - 86400000).toISOString().split('T')[0];
    const fiveDaysAgo = new Date(now - 5 * 86400000).toISOString().split('T')[0];
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()).toISOString().split('T')[0];

    // Trends table
    const trends = [
        ['Today', appointments.filter(a => a.date === today).length],
        ['Yesterday', appointments.filter(a => a.date === yesterday).length],
        ['Last 5 Days', appointments.filter(a => a.date >= fiveDaysAgo).length],
        ['Last 1 Month', appointments.filter(a => a.date >= oneMonthAgo).length],
        ['Total', appointments.length],
    ];
    const trendsTable = document.getElementById('trends-table');
    trends.forEach(([period, count]) => {
        trendsTable.innerHTML += `<tr><td>${period}</td><td><strong>${count}</strong></td></tr>`;
    });

    // Recent users
    const recentUsers = document.getElementById('recent-users');
    users.sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 5).forEach(u => {
        const roleBadge = u.role === 'doctor' ? 'badge-primary' : (u.role === 'admin' ? 'badge-danger' : 'badge-success');
        recentUsers.innerHTML += `<tr><td>${u.name}</td><td><span class="badge ${roleBadge}">${u.role}</span></td><td style="color:var(--text-muted); font-size:0.85rem;">${u.email}</td></tr>`;
    });

    // Top doctors
    const topDoctors = document.getElementById('top-doctors');
    doctors.forEach(doc => {
        const docApps = appointments.filter(a => String(a.doctorId) === String(doc.id));
        const completed = docApps.filter(a => a.status === 'completed').length;
        topDoctors.innerHTML += `<tr><td><strong>${doc.name}</strong></td><td>${doc.specialty}</td><td>${docApps.length}</td><td style="color:var(--success); font-weight:600;">${completed}</td></tr>`;
    });

    // PDF Export
    window.exportAdminReport = function() {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();
        const w = pdf.internal.pageSize.getWidth();

        // Header
        pdf.setFillColor(13, 148, 136);
        pdf.rect(0, 0, w, 35, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(22);
        pdf.setFont('helvetica', 'bold');
        pdf.text('TeleCare - Admin Report', 15, 18);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 15, 27);

        let y = 50;
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Platform Overview', 15, y);
        y += 12;

        const stats = [
            ['Registered Patients', patients.length],
            ['Registered Doctors', doctors.length],
            ['Total Appointments', appointments.length],
            ['Total Prescriptions', prescriptions.length],
            ['Appointments Today', appointments.filter(a => a.date === today).length],
            ['Appointments (Last 5 Days)', appointments.filter(a => a.date >= fiveDaysAgo).length],
            ['Appointments (Last Month)', appointments.filter(a => a.date >= oneMonthAgo).length],
        ];

        pdf.setFillColor(240, 253, 250);
        pdf.rect(15, y - 4, w - 30, 10, 'F');
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 116, 139);
        pdf.text('METRIC', 20, y + 3);
        pdf.text('VALUE', w - 50, y + 3);
        y += 12;

        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(10);
        stats.forEach(([label, count]) => {
            pdf.text(label, 20, y);
            pdf.text(String(count), w - 50, y);
            pdf.setDrawColor(226, 232, 240);
            pdf.line(15, y + 3, w - 15, y + 3);
            y += 9;
        });

        y += 10;
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Doctor Performance', 15, y);
        y += 10;

        pdf.setFillColor(240, 253, 250);
        pdf.rect(15, y - 4, w - 30, 10, 'F');
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(100, 116, 139);
        pdf.text('DOCTOR', 20, y + 3);
        pdf.text('SPECIALTY', 80, y + 3);
        pdf.text('APPOINTMENTS', 130, y + 3);
        pdf.text('COMPLETED', 165, y + 3);
        y += 12;

        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(15, 23, 42);
        doctors.forEach(doc => {
            if (y > 270) { pdf.addPage(); y = 20; }
            const docApps = appointments.filter(a => String(a.doctorId) === String(doc.id));
            const completed = docApps.filter(a => a.status === 'completed').length;
            pdf.text(doc.name.substring(0, 25), 20, y);
            pdf.text(doc.specialty, 80, y);
            pdf.text(String(docApps.length), 140, y);
            pdf.text(String(completed), 175, y);
            y += 8;
        });

        const pageH = pdf.internal.pageSize.getHeight();
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text('TeleCare Telemedicine Platform - Computer Generated Report', w / 2, pageH - 10, { align: 'center' });

        pdf.save(`Admin_Report_${today}.pdf`);
        window.showToast("Report downloaded!", "success");
    };
});
