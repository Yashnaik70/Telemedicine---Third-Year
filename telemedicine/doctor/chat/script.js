import { getData, saveData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['doctor']);
    const user = window.getUser();
    if (!user) return;

    const doctors = await getData('doctors');
    const myDocProfile = doctors.find(d => d.email === user.email);
    const docId = myDocProfile ? myDocProfile.id : null;

    const appointments = await getData('appointments');
    const allUsers = await getData('users');

    // Get unique patients who have appointments with this doctor
    const myPatientIds = [...new Set(appointments.filter(a => String(a.doctorId) === String(docId)).map(a => a.patientId))];
    const contactsList = document.getElementById('contacts-list');
    let selectedPatientId = null;

    if (myPatientIds.length === 0) {
        contactsList.innerHTML = `<p style="padding:1.5rem; color:var(--text-muted); text-align:center;">No patients yet</p>`;
        return;
    }

    myPatientIds.forEach(pId => {
        const patient = allUsers.find(u => String(u.id) === String(pId));
        if (!patient) return;
        const initials = patient.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const div = document.createElement('div');
        div.className = 'chat-contact';
        div.dataset.patientId = pId;
        div.innerHTML = `
            <div class="contact-avatar">${initials}</div>
            <div class="contact-info">
                <h5>${patient.name}</h5>
                <p>${patient.email || 'Patient'}</p>
            </div>
        `;
        div.onclick = () => openChat(pId, patient);
        contactsList.appendChild(div);
    });

    async function openChat(patientId, patient) {
        selectedPatientId = patientId;
        // Highlight active contact
        document.querySelectorAll('.chat-contact').forEach(c => c.classList.remove('active'));
        document.querySelector(`.chat-contact[data-patient-id="${patientId}"]`).classList.add('active');

        const initials = patient.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const chatArea = document.getElementById('chat-area');
        chatArea.innerHTML = `
            <div class="chat-header">
                <div class="contact-avatar" style="width:36px; height:36px; font-size:0.8rem; border-radius:50%; background:linear-gradient(135deg, var(--primary), var(--primary-light)); color:white; display:flex; align-items:center; justify-content:center; font-weight:bold;">${initials}</div>
                <div>
                    <h4 style="font-size:0.95rem;">${patient.name}</h4>
                    <p style="font-size:0.75rem; color:var(--text-muted);">${patient.phone || ''}</p>
                </div>
            </div>
            <div class="chat-messages" id="messages-area"></div>
            <div class="chat-input">
                <input type="text" id="msg-input" placeholder="Type a message..." onkeypress="if(event.key==='Enter') sendMessage()">
                <button onclick="sendMessage()"><i class="fas fa-paper-plane"></i></button>
            </div>
        `;

        await loadMessages(patientId);
    }

    async function loadMessages(patientId) {
        const messages = await getData('messages');
        const chatMsgs = messages.filter(m =>
            (String(m.senderId) === String(user.id) && String(m.receiverId) === String(patientId)) ||
            (String(m.senderId) === String(patientId) && String(m.receiverId) === String(user.id))
        ).sort((a, b) => new Date(a.created_at || a.timestamp) - new Date(b.created_at || b.timestamp));

        const area = document.getElementById('messages-area');
        if (!area) return;
        area.innerHTML = '';

        if (chatMsgs.length === 0) {
            area.innerHTML = `<div style="text-align:center; color:var(--text-muted); padding:2rem;">No messages yet. Start the conversation!</div>`;
        }

        chatMsgs.forEach(m => {
            const isSent = String(m.senderId) === String(user.id);
            const div = document.createElement('div');
            div.className = `msg ${isSent ? 'sent' : 'received'}`;
            const time = m.created_at ? new Date(m.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '';
            div.innerHTML = `${m.message}<div class="msg-time">${time}</div>`;
            area.appendChild(div);
        });

        area.scrollTop = area.scrollHeight;
    }

    window.sendMessage = async function() {
        const input = document.getElementById('msg-input');
        const text = input.value.trim();
        if (!text || !selectedPatientId) return;

        await saveData('messages', {
            senderId: user.id,
            receiverId: parseInt(selectedPatientId) || selectedPatientId,
            message: text,
            timestamp: new Date().toISOString()
        });

        input.value = '';
        await loadMessages(selectedPatientId);
    };
});
