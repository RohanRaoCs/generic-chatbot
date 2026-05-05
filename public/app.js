const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const sendButton = document.getElementById('send-button');
const typingIndicator = document.getElementById('typing-indicator');

let chatHistory = [
    { role: 'assistant', content: "Hello! I'm Aura. How can I assist you today?" }
];

function addMessage(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    messageDiv.classList.add(role === 'user' ? 'user-message' : 'ai-message');
    messageDiv.textContent = content;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    chatInput.value = '';

    addMessage('user', text);
    chatHistory.push({ role: 'user', content: text });

    typingIndicator.style.display = 'block';
    sendButton.disabled = true;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ messages: chatHistory }),
        });

        const data = await response.json();

        if (data.error) {
            addMessage('ai', `Error: ${data.error}`);
        } else {
            addMessage('assistant', data.message);
            chatHistory.push({ role: 'assistant', content: data.message });
        }
    } catch (error) {
        addMessage('ai', 'Error: Failed to connect to server.');
        console.error(error);
    } finally {
        typingIndicator.style.display = 'none';
        sendButton.disabled = false;
        chatInput.focus();
    }
}

sendButton.addEventListener('click', sendMessage);

chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

chatInput.focus();
