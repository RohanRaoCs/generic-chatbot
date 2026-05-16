# Aura Chat

A minimal multi-session chatbot powered by OpenAI. Stateless server (Express + OpenAI SDK), browser-side session storage via `localStorage`. Create new chats, switch between them, delete chats — all without a database.

## Features

- Multi-session chat: sidebar with create / switch / delete
- Session titles auto-derived from the first user message
- Per-session message history persisted in `localStorage`
- Stateless Node/Express backend that forwards to OpenAI Chat Completions
- Clean glassmorphism UI

## Prerequisites

- **Node.js 18 or higher** (uses ES2022 features and native `fetch`)
- An **OpenAI API key** — create one at https://platform.openai.com/api-keys

## Local setup

### 1. Clone the repo

```bash
git clone https://github.com/RohanRaoCs/generic-chatbot.git
cd generic-chatbot
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create `.env`

In the project root, create a file named `.env` with the following content:

```
OPENAI_API_KEY=sk-your-real-openai-key-here
PORT=3232
```

Replace `sk-your-real-openai-key-here` with your actual OpenAI key. `PORT` is optional; defaults to `3000` if omitted.

> `.env` is gitignored, so your key will never be committed.

### 4. Start the server

```bash
npm start
```

You should see:

```
Server running at http://localhost:3232
```

### 5. Open the app

Visit **http://localhost:3232** in your browser.

## Usage

- **New chat** — click the **＋** button in the sidebar
- **Switch chat** — click any chat in the sidebar
- **Delete chat** — hover a chat, click the **×** that appears (confirmation prompt)
- **Send message** — type and press Enter, or click Send

All sessions are stored under `localStorage` key `aura_sessions_v1`. To wipe everything, open DevTools → Application → Local Storage → clear the entries, or run `localStorage.clear()` in the console.

## Project structure

```
generic-chatbot/
├── server.js          # Express server + /api/chat endpoint (stateless)
├── package.json
├── public/
│   ├── index.html     # Sidebar + chat layout
│   ├── style.css      # Glassmorphism theme
│   └── app.js         # Session management + chat client
└── .env               # Your OpenAI key (gitignored)
```

## Troubleshooting

**"OpenAI API Key not configured"**
Your `.env` is missing or contains the placeholder value. Make sure `OPENAI_API_KEY` is set and starts with `sk-`.

**Port already in use (`EADDRINUSE`)**
Change `PORT` in `.env`, or kill the process holding the port:
- Windows: `netstat -ano | findstr :3232` then `taskkill /PID <pid> /F`
- macOS / Linux: `lsof -ti:3232 | xargs kill -9`

**OpenAI 401 / quota errors**
Check key validity and billing status at https://platform.openai.com.

## License

ISC
