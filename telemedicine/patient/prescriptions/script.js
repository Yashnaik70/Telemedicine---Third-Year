import { getData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['patient']);
    const user = window.getUser();
    if (!user) return;
    document.getElementById('topbar-user-name').innerText = user.name;

    const tableBody = document.getElementById('prescriptions-table');

    window.downloadPDF = function(prescId) {
        window.showToast("Generating PDF...", "info");
        setTimeout(async () => {
            const prescriptions = await getData('prescriptions');
            const doctors = await getData('doctors');
            
            const p = prescriptions.find(x => String(x.id) === String(prescId));
            if(!p) return;
            const doc = doctors.find(d => String(d.id) === String(p.doctorId));
            
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF();
            const w = pdf.internal.pageSize.getWidth();

            // === Header Bar ===
            pdf.setFillColor(13, 148, 136); // Teal
            pdf.rect(0, 0, w, 35, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(24);
            pdf.setFont('helvetica', 'bold');
            pdf.text('TeleCare', 15, 18);
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            pdf.text('Prescription', 15, 27);
            pdf.setFontSize(10);
            pdf.text(`Ref: RX-${p.id}`, w - 15, 18, { align: 'right' });
            pdf.text(`Date: ${p.date}`, w - 15, 27, { align: 'right' });

            // === Patient & Doctor Info ===
            pdf.setTextColor(15, 23, 42);
            let y = 50;
            pdf.setFillColor(240, 253, 250);
            pdf.roundedRect(15, y - 5, w - 30, 30, 3, 3, 'F');

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'bold');
            pdf.text('PATIENT', 20, y + 3);
            pdf.setFont('helvetica', 'normal');
            pdf.text(user.name, 20, y + 10);
            pdf.text(user.email || '', 20, y + 17);

            pdf.setFont('helvetica', 'bold');
            pdf.text('DOCTOR', w / 2 + 10, y + 3);
            pdf.setFont('helvetica', 'normal');
            pdf.text(doc ? doc.name : 'Unknown', w / 2 + 10, y + 10);
            pdf.text(doc ? doc.specialty : '', w / 2 + 10, y + 17);

            y = 90;
            // === Divider ===
            pdf.setDrawColor(13, 148, 136);
            pdf.setLineWidth(0.5);
            pdf.line(15, y, w - 15, y);

            // === Rx Symbol ===
            y += 12;
            pdf.setFontSize(26);
            pdf.setTextColor(13, 148, 136);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Rx', 15, y);

            // === Diagnosis ===
            y += 12;
            pdf.setFontSize(11);
            pdf.setTextColor(100, 116, 139);
            pdf.setFont('helvetica', 'bold');
            pdf.text('DIAGNOSIS', 15, y);
            y += 7;
            pdf.setTextColor(15, 23, 42);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(12);
            const diagLines = pdf.splitTextToSize(p.diagnosis || '—', w - 30);
            pdf.text(diagLines, 15, y);
            y += diagLines.length * 7 + 8;

            // === Medicines ===
            pdf.setFontSize(11);
            pdf.setTextColor(100, 116, 139);
            pdf.setFont('helvetica', 'bold');
            pdf.text('MEDICINES', 15, y);
            y += 7;
            pdf.setTextColor(15, 23, 42);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(12);
            const medLines = pdf.splitTextToSize(p.medicines || '—', w - 30);
            medLines.forEach((line, i) => {
                pdf.text(`• ${line}`, 15, y + i * 7);
            });
            y += medLines.length * 7 + 8;

            // === Instructions ===
            if (p.instructions) {
                pdf.setFontSize(11);
                pdf.setTextColor(100, 116, 139);
                pdf.setFont('helvetica', 'bold');
                pdf.text('INSTRUCTIONS', 15, y);
                y += 7;
                pdf.setTextColor(15, 23, 42);
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(12);
                const instLines = pdf.splitTextToSize(p.instructions, w - 30);
                pdf.text(instLines, 15, y);
                y += instLines.length * 7 + 10;
            }

            // === Footer ===
            const pageH = pdf.internal.pageSize.getHeight();
            pdf.setDrawColor(226, 232, 240);
            pdf.line(15, pageH - 25, w - 15, pageH - 25);
            pdf.setFontSize(8);
            pdf.setTextColor(148, 163, 184);
            pdf.text('This is a computer-generated prescription from TeleCare Telemedicine Platform.', w / 2, pageH - 18, { align: 'center' });
            pdf.text('For any queries, contact support@telecare.in', w / 2, pageH - 12, { align: 'center' });

            pdf.save(`Prescription_${user.name.replace(/\s/g, '_')}_${p.date}.pdf`);
            window.showToast("Downloaded!", "success");
        }, 500);
    };

    const prescriptions = await getData('prescriptions');
    const doctors = await getData('doctors');
    
    const myPresc = prescriptions.filter(p => String(p.patientId) === String(user.id)).sort((a,b) => new Date(b.date) - new Date(a.date));

    if(myPresc.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding:2rem;">No prescriptions found yet.</td></tr>`;
        return;
    }

    myPresc.forEach(p => {
        const doc = doctors.find(d => String(d.id) === String(p.doctorId));
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${p.date}</strong></td>
            <td>${doc ? doc.name : 'Unknown'}</td>
            <td>${p.diagnosis}</td>
            <td>
                <button class="btn" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" onclick="downloadPDF(${p.id})"><i class="fas fa-file-pdf"></i> Download PDF</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
});
