import { getData, saveData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['patient']);
    const user = window.getUser();
    if (!user) return;
    document.getElementById('topbar-user-name').innerText = user.name;

    const list = document.getElementById('records-list');
    
    async function renderRecords() {
        list.innerHTML = '';
        const allRecords = await getData('records');
        const myRecords = allRecords.filter(r => String(r.patientId) === String(user.id)).sort((a,b) => new Date(b.date) - new Date(a.date));

        if(myRecords.length === 0) {
            list.innerHTML = `<p style="color:var(--text-muted); padding: 1rem;">No records uploaded yet.</p>`;
            return;
        }

        myRecords.forEach(rec => {
            const div = document.createElement('div');
            div.style.padding = '1rem';
            div.style.borderBottom = '1px solid var(--border)';
            div.style.display = 'flex';
            div.style.justifyContent = 'space-between';
            div.style.alignItems = 'center';
            div.innerHTML = `
                <div>
                    <i class="fas fa-file-pdf" style="color: var(--danger); margin-right: 10px; font-size: 1.2rem;"></i>
                    <strong>${rec.name}</strong> <span style="color:var(--text-muted); font-size: 0.85rem; margin-left:10px;">Uploaded: ${rec.date}</span>
                </div>
                <button class="btn" style="background: var(--background); color: var(--text-main); border: 1px solid var(--border); box-shadow: none; padding: 0.3rem 0.6rem;" onclick="window.showToast('File placeholder downloaded', 'success')"><i class="fas fa-download"></i></button>
            `;
            list.appendChild(div);
        });
    }

    await renderRecords();

    document.getElementById('upload-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('record-file');
        if(fileInput.files.length === 0) return;

        const filename = fileInput.files[0].name;
        const newRecord = {
            patientId: user.id,
            name: filename,
            date: new Date().toISOString().split('T')[0]
        };

        await saveData('records', newRecord);

        window.showToast("Record uploaded successfully!", "success");
        e.target.reset();
        await renderRecords();
    });
});
