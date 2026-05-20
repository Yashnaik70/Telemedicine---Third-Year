import { getData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['patient']);
    const user = window.getUser();
    if (!user) return;

    document.getElementById('topbar-user-name').innerText = user.name;
    const doctorsGrid = document.getElementById('doctors-list');
    
    async function renderDoctors(filterSpec = '') {
        const doctors = await getData('doctors');
        doctorsGrid.innerHTML = '';
        
        const filtered = filterSpec ? doctors.filter(d => d.specialty.toLowerCase().includes(filterSpec.toLowerCase())) : doctors;
        
        if(filtered.length === 0){
            doctorsGrid.innerHTML = `<p style="padding:1rem; color:var(--text-muted);">No doctors found.</p>`;
            return;
        }

        filtered.forEach(doc => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div style="font-size: 2.5rem; color: var(--primary); margin-bottom: 1rem;"><i class="fas fa-user-md"></i></div>
                <h3 style="margin-bottom:0.5rem;">${doc.name}</h3>
                <p style="color: var(--text-muted); margin-bottom: 0.2rem;">${doc.specialty}</p>
                <p style="font-size: 0.9rem; margin-bottom: 1.5rem;"><i class="fas fa-briefcase"></i> ${doc.experience} exp</p>
                <a href="../book/index.html?doctorId=${doc.id}" class="btn" style="width: 100%;"><i class="fas fa-calendar-plus"></i> Book Now</a>
            `;
            doctorsGrid.appendChild(card);
        });
    }

    await renderDoctors();

    document.getElementById('spec-filter').addEventListener('change', async (e) => {
        await renderDoctors(e.target.value);
    });
});
