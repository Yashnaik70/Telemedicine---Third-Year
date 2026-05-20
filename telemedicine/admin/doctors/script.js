import { getData, saveData, deleteData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['admin']);
    document.getElementById('topbar-user-name').innerText = "Administrator";

    const tableBody = document.getElementById('doctors-table');

    window.deleteDoctor = async function(id) {
        if(confirm("Are you sure you want to remove this doctor?")) {
            await deleteData('doctors', id);
            window.showToast("Doctor removed", "success");
            await renderDoctors();
        }
    };

    async function renderDoctors() {
        const doctors = await getData('doctors');
        tableBody.innerHTML = '';
        
        doctors.forEach(doc => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight: 500;">${doc.name}</td>
                <td><span class="badge badge-primary">${doc.specialty}</span></td>
                <td>${doc.experience}</td>
                <td>${doc.email}</td>
                <td>
                    <button class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" onclick="deleteDoctor(${doc.id})"><i class="fas fa-trash"></i> Remove</button>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }

    document.getElementById('add-doctor-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('doc-name').value;
        const specialty = document.getElementById('doc-spec').value;
        const email = document.getElementById('doc-email').value;
        const experience = document.getElementById('doc-exp').value;
        
        await saveData('doctors', {
            name,
            specialty,
            email,
            experience
        });
        
        const users = await getData('users');
        if(!users.find(u => u.email === email)) {
            await saveData('users', {
                name,
                email,
                phone: '1234567890',
                password: 'password123',
                role: 'doctor'
            });
        }

        window.showToast("Doctor added successfully!", "success");
        e.target.reset();
        await renderDoctors();
    });

    await renderDoctors();
});
