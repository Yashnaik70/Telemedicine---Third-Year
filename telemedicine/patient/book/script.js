import { getData, saveData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['patient']);
    const user = window.getUser();
    if (!user) return;

    document.getElementById('topbar-user-name').innerText = user.name;
    const docSelect = document.getElementById('doctor');
    const doctors = await getData('doctors');
    
    const urlParams = new URLSearchParams(window.location.search);
    const preselectedId = urlParams.get('doctorId');

    doctors.forEach(doc => {
        const opt = document.createElement('option');
        opt.value = doc.id;
        opt.textContent = `${doc.name} (${doc.specialty})`;
        if(preselectedId && preselectedId == doc.id) {
            opt.selected = true;
        }
        docSelect.appendChild(opt);
    });

    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;

    document.getElementById('booking-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const doctorId = document.getElementById('doctor').value;
        const date = document.getElementById('date').value;
        const time = document.getElementById('time').value;
        const reason = document.getElementById('reason').value;

        if(!doctorId) {
            window.showToast("Please select a doctor.", "error"); return;
        }

        const newApp = {
            patientId: user.id,
            doctorId: parseInt(doctorId) || doctorId,
            date,
            time,
            reason,
            status: 'scheduled'
        };

        // Suppabase insert (saveData)
        await saveData('appointments', newApp);
        
        window.showToast("Appointment booked successfully!", "success");
        setTimeout(() => {
            window.location.href = '../appointments/index.html';
        }, 1500);
    });
});
