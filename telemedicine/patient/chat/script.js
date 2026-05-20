import { getData, saveData } from '../../shared/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    window.checkAuth(['patient']);
    const user = window.getUser();
    if (!user) return;

    const appointments = await getData('appointments');
    const doctors = await getData('doctors');
    const allUsers = await getData('users');

    // Get doctors this patient has appointments with
    const myDoctorIds = [...new Set(appointments.filter(a => String(a.patientId) === String(user.id)).map(a => a.doctorId))];
    const contactsList = document.getElementById('contacts-list');
    let selectedDoctorUserId = null;

    if (myDoctorIds.length === 0) {
        contactsList.innerHTML = `<p style="padding:1.5rem; color:var(--text-muted); text-align:center;">Book an appointment to chat with a doctor</p>`;
        return;
    }

    myDoctorIds.forEach(dId => {
        const doctor = doctors.find(d => String(d.id) === String(dId));
        if (!doctor) return;
        // Find the doctor's user account
        const docUser = allUsers.find(u => u.email === doctor.email);
        const initials = doctor.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const div = document.createElement('div');
        div.className = 'chat-contact';
        div.dataset.doctorId = docUser ? docUser.id : dId;
        div.innerHTML = `
            <div class="contact-avatar">${initials}</div>
            <div class="contact-info">
                <h5>${doctor.name}</h5>
                <p>${doctor.specialty}</p>
            </div>
        `;
        div.onclick = () => openChat(docUser ? docUser.id : dId, doctor);
        contactsList.appendChild(div);
    });

    async function openChat(doctorUserId, doctor) {
        selectedDoctorUserId = doctorUserId;
        document.querySelectorAll('.chat-contact').forEach(c => c.classList.remove('active'));
        document.querySelector(`.chat-contact[data-doctor-id="${doctorUserId}"]`).classList.add('active');

        const initials = doctor.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const chatArea = document.getElementById('chat-area');
        chatArea.innerHTML = `
            <div style="padding:1rem 1.5rem; border-bottom:1px solid var(--border); background:white; display:flex; align-items:center; gap:12px;">
                <div class="contact-avatar" style="width:36px; height:36px; font-size:0.8rem; border-radius:50%; background:linear-gradient(135deg, var(--primary), var(--primary-light)); color:white; display:flex; align-items:center; justify-content:center; font-weight:bold;">${initials}</div>
                <div>
                    <h4 style="font-size:0.95rem;">${doctor.name}</h4>
                    <p style="font-size:0.75rem; color:var(--text-muted);">${doctor.specialty}</p>
                </div>
            </div>
            <div class="chat-messages" id="messages-area"></div>
            <div class="chat-input">
                <input type="text" id="msg-input" placeholder="Type a message..." onkeypress="if(event.key==='Enter') sendMessage()">
                <button onclick="sendMessage()"><i class="fas fa-paper-plane"></i></button>
            </div>
        `;

        await loadMessages(doctorUserId);
    }

    async function loadMessages(doctorUserId) {
        const messages = await getData('messages');
        const chatMsgs = messages.filter(m =>
            (String(m.senderId) === String(user.id) && String(m.receiverId) === String(doctorUserId)) ||
            (String(m.senderId) === String(doctorUserId) && String(m.receiverId) === String(user.id))
        ).sort((a, b) => new Date(a.created_at || a.timestamp) - new Date(b.created_at || b.timestamp));

        const area = document.getElementById('messages-area');
        if (!area) return;
        area.innerHTML = '';

        if (chatMsgs.length === 0) {
            area.innerHTML = `<div style="text-align:center; color:var(--text-muted); padding:2rem;">No messages yet. Say hello to your doctor!</div>`;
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
        if (!text || !selectedDoctorUserId) return;

        await saveData('messages', {
            senderId: user.id,
            receiverId: parseInt(selectedDoctorUserId) || selectedDoctorUserId,
            message: text,
            timestamp: new Date().toISOString()
        });

        input.value = '';
        await loadMessages(selectedDoctorUserId);
    };
});
