// Aura chatbot — multi-session, stateless server.
// Sessions persist in localStorage. Each session = { id, title, messages[] }.

const STORAGE_KEY = 'aura_sessions_v1';
const ACTIVE_KEY = 'aura_active_session_v1';
const GREETING = "Hello! I'm Aura. How can I assist you today?";

const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const sendButton = document.getElementById('send-button');
const typingIndicator = document.getElementById('typing-indicator');
const sessionsList = document.getElementById('sessions-list');
const sessionTitle = document.getElementById('session-title');
const newChatBtn = document.getElementById('new-chat-btn');

let sessions = loadSessions();
let activeId = localStorage.getItem(ACTIVE_KEY) || null;

function loadSessions() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveSessions() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    if (activeId) localStorage.setItem(ACTIVE_KEY, activeId);
}

function newId() {
    return (crypto.randomUUID && crypto.randomUUID()) || ('s-' + Date.now() + '-' + Math.random().toString(36).slice(2));
}

function summariseTitle(text) {
    const t = (text || '').replace(/\s+/g, ' ').trim();
    if (!t) return 'New chat';
    return t.slice(0, 40) + (t.length > 40 ? '…' : '');
}

function getActive() {
    return sessions.find((s) => s.id === activeId) || null;
}

function ensureActive() {
    if (!getActive()) {
        if (sessions.length > 0) {
            activeId = sessions[0].id;
        } else {
            createSession();
            return;
        }
    }
    saveSessions();
}

function createSession() {
    const s = {
        id: newId(),
        title: 'New chat',
        messages: [{ role: 'assistant', content: GREETING }],
        createdAt: Date.now(),
    };
    sessions.unshift(s);
    activeId = s.id;
    saveSessions();
    render();
}

function deleteSession(id) {
    sessions = sessions.filter((s) => s.id !== id);
    if (activeId === id) activeId = null;
    saveSessions();
    ensureActive();
    render();
}

function switchSession(id) {
    activeId = id;
    saveSessions();
    render();
}

function renderSidebar() {
    sessionsList.innerHTML = '';
    for (const s of sessions) {
        const item = document.createElement('div');
        item.className = 'session-item' + (s.id === activeId ? ' active' : '');

        const t = document.createElement('span');
        t.className = 'session-title';
        t.textContent = s.title;
        item.appendChild(t);

        const del = document.createElement('button');
        del.className = 'session-delete';
        del.textContent = '×';
        del.title = 'Delete chat';
        del.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!confirm(`Delete "${s.title}"?`)) return;
            deleteSession(s.id);
        });
        item.appendChild(del);

        item.addEventListener('click', () => switchSession(s.id));
        sessionsList.appendChild(item);
    }
}

function renderMessages() {
    chatMessages.innerHTML = '';
    const active = getActive();
    if (!active) return;
    sessionTitle.textContent = active.title || 'AURA CHAT';
    for (const m of active.messages) {
        addMessageBubble(m.role, m.content);
    }
}

function addMessageBubble(role, content) {
    const div = document.createElement('div');
    div.classList.add('message');
    div.classList.add(role === 'user' ? 'user-message' : 'ai-message');
    div.textContent = content;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
}

function render() {
    renderSidebar();
    renderMessages();
}

async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;
    const active = getActive();
    if (!active) return;

    chatInput.value = '';

    active.messages.push({ role: 'user', content: text });
    addMessageBubble('user', text);

    // Auto-title from first user message
    if (active.title === 'New chat') {
        active.title = summariseTitle(text);
        sessionTitle.textContent = active.title;
        renderSidebar();
    }
    saveSessions();

    typingIndicator.style.display = 'block';
    sendButton.disabled = true;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: active.messages }),
        });
        const data = await response.json();

        if (data.error) {
            addMessageBubble('assistant', `Error: ${data.error}`);
        } else {
            active.messages.push({ role: 'assistant', content: data.message });
            addMessageBubble('assistant', data.message);
            saveSessions();
        }
    } catch (e) {
        addMessageBubble('assistant', 'Error: Failed to connect to server.');
        console.error(e);
    } finally {
        typingIndicator.style.display = 'none';
        sendButton.disabled = false;
        chatInput.focus();
    }
}

newChatBtn.addEventListener('click', createSession);
sendButton.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

ensureActive();
render();
chatInput.focus();
