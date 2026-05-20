import { getData, saveData, updateData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['doctor']);

    const user = window.getUser();
    if (!user) return;

    const staticDoctors = await getData('doctors');
    const myDocProfile = staticDoctors.find(d => d.email === user.email);
    const docId = myDocProfile ? myDocProfile.id : null;

    const patientSelect = document.getElementById('patient-select');
    const appointments = await getData('appointments');
    const users = await getData('users');

    const myPatientIds = [...new Set(appointments.filter(app => String(app.doctorId) === String(docId)).map(app => app.patientId))];
    
    const urlParams = new URLSearchParams(window.location.search);
    const preselectedPatientId = urlParams.get('patientId');

    myPatientIds.forEach(pId => {
        const patient = users.find(u => String(u.id) === String(pId));
        if (patient) {
            const option = document.createElement('option');
            option.value = patient.id;
            option.textContent = patient.name;
            if (preselectedPatientId && preselectedPatientId == patient.id) {
                option.selected = true;
            }
            patientSelect.appendChild(option);
        }
    });

    if(myPatientIds.length === 0) {
        const option = document.createElement('option');
        option.textContent = "No patients available";
        option.disabled = true;
        patientSelect.appendChild(option);
    }

    document.getElementById('prescription-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        const pId = document.getElementById('patient-select').value;
        const diagnosis = document.getElementById('diagnosis').value;
        const medicines = document.getElementById('medicines').value;
        const instructions = document.getElementById('instructions').value;

        if(!pId) {
            window.showToast("Please select a patient", "error");
            return;
        }

        const newPresc = {
            doctorId: parseInt(docId) || docId,
            patientId: parseInt(pId) || pId,
            diagnosis,
            medicines,
            instructions,
            date: new Date().toISOString().split('T')[0]
        };

        await saveData('prescriptions', newPresc);

        const latestApp = appointments.filter(a => String(a.patientId) === String(pId) && String(a.doctorId) === String(docId) && a.status !== 'cancelled').sort((a,b) => new Date(b.date) - new Date(a.date))[0];
        if (latestApp) {
            await updateData('appointments', latestApp.id, { status: 'completed' });
        }

        window.showToast("Prescription saved successfully!", "success");
        setTimeout(() => {
            window.location.href = '../appointments/index.html';
        }, 1500);
    });
});
