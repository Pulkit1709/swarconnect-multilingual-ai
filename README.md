# SwarConnect AI: Multilingual Voice Assistant (Hindi + Telugu)

SwarConnect AI is a premium, production-ready full-stack voice assistant application designed for technical demonstrations and pitch presentations. It implements a zero-delay local voice interaction loop, allowing users to converse naturally in **Hindi**, **Telugu**, **Hinglish**, and **Telugu-English mixed scripts**.

The system features a custom glassmorphism visual layout with dynamic audio waves (Canvas/Web Audio API) and a real-time transaction monitor showcasing server intents and context memory structures in a terminal-like interface.

---

## 🎙️ Core Features

- **Multilingual Intent Recognition Engine**: Rule-matching classifier designed to parse code-mixed transcripts (e.g. Hinglish: *"Mujhe demo schedule karna hai"* or Telugu-English: *"Price entha?"*).
- **Speech-to-Text (STT)**: Built using the browser Web Speech API `SpeechRecognition` configured for regional locales (`hi-IN` and `te-IN`). Includes live interim transcript styling and automatic silence-stop thresholds.
- **Text-to-Speech (TTS)**: Built using the browser `SpeechSynthesis` API. Auto-maps language response tracks to local regional Indian voices (`hi-IN`, `te-IN`) with standard English-India system voice fallbacks.
- **Glassmorphic Sound-Wave Visualizer**: Custom Canvas-based visualizer that syncs to status states (idle, listening, processing, speaking). Pulls from real microphone volume streams using Web Audio API nodes, with robust mathematical wave fallbacks.
- **Session Memory Variables**: Automatically detects name introductions (*"mera naam Raju"* / *"naa peru Raju"*) and tracks active session intents to personalize replies.
- **Server Transaction logs**: Appends dialog logs into a persistent JSON file (`server/logs/chat_logs.json`), rendered in a retro monospace console on the UI. Supports manual database flushing and JSON log exports.
- **Accessibility & Fallback Mode**: Supports manual typing using an integrated keyboard slide-out drawer.
- **ngrok Compatible**: Tunnels to local dev servers for instant, mobile-responsive client demonstrations with HTTPS audio access.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS (3.4+), Framer Motion (11.2+), Lucide Icons
- **Backend**: Node.js, Express.js (ES Modules, CORS enabled)
- **Speech Integration**: Web Speech API (`SpeechRecognition`, `SpeechSynthesis`), Web Audio API
- **Storage**: JSON File System Logs (`logs/chat_logs.json`)

---

## 📂 Project Structure

```
hindi-telugu-voice-bot/
├── package.json               # Root scripts (Runs client + server concurrently)
├── README.md                  # System Documentation
├── client/                    # Vite React Frontend
│   ├── package.json           # Client packages
│   ├── vite.config.js         # Port & proxy details
│   ├── tailwind.config.js     # Glass theme variables
│   ├── postcss.config.js
│   ├── index.html             # Google Fonts & SEO tags
│   └── src/
│       ├── main.jsx           
│       ├── index.css          # Glow effects & custom scrollbars
│       ├── App.jsx            # State Orchestrator
│       ├── components/
│       │   ├── Header.jsx            # Brand and state badge
│       │   ├── VoiceVisualizer.jsx   # Canvas audio monitor
│       │   ├── TranscriptPanel.jsx   # Live voice transcripts
│       │   ├── ChatContainer.jsx     # Scrolling chat bubbles & starters
│       │   ├── ChatBubble.jsx        # Speech bubble & replay button
│       │   ├── ControlPanel.jsx      # Mic button, keyboard, & language tabs
│       │   ├── LogViewer.jsx         # Retro server console
│       │   └── Toast.jsx             # Alert messages
│       ├── hooks/
│       │   ├── useSpeechRecognition.js
│       │   └── useSpeechSynthesis.js
│       ├── services/
│       │   └── api.js                # API client
│       └── utils/
│           └── helpers.js
└── server/                    # Node Express Backend
    ├── package.json           # Server packages
    ├── server.js              # Server entry point
    ├── controllers/
    │   └── chatController.js  # Dialogue controller handlers
    ├── routes/
    │   └── api.js             # API routes
    ├── logs/
    │   └── chat_logs.json     # Persistent dialogue log
    └── services/
        ├── intentEngine.js    # Mixed-language intent rules
        └── loggingService.js  # JSON appenders
```

---

## ⚡ Quick Start: Running Locally

### 1. Installation

Clone this repository and run the installation script at the root directory to install packages for the root, frontend client, and backend server:

```bash
npm run install:all
```

*Alternatively, manually install inside directories:*
```bash
# Root
npm install

# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Startup

Launch both the Express backend and the Vite frontend simultaneously using the root development script:

```bash
npm run dev
```

*The development servers will start at the following addresses:*
- **Vite React Client**: `http://localhost:5173`
- **Express Backend**: `http://localhost:5000`

---

## 🌐 Shareable Demo via ngrok

To share this project with remote users or test mobile microphone responsiveness, expose your local dev server using ngrok.

### Step 1: Fire up local servers
Make sure both systems are running locally via:
```bash
npm run dev
```

### Step 2: Tunnel the Client
Open a new terminal window and run ngrok pointing to the Vite client port (5173):
```bash
ngrok http 5173
```

### Step 3: Test on mobile
Copy the **HTTPS forwarding URL** generated by ngrok (e.g. `https://xxxx.ngrok-free.app`) and open it in Google Chrome on your Android phone or Safari/Chrome on iOS.

> [!IMPORTANT]
> **HTTPS requirement**: Web Speech API requires a secure context (HTTPS) to request microphone permissions in modern browsers. Tunnelling through ngrok's HTTPS link ensures the browser will grant audio access.

---

## 💬 Dialogue Examples to Try

The bot has a robust pattern classifier to recognize mixed expressions:

| User Dialogue (Mixed Speak) | Detected Intent | Bot Response Example |
| :--- | :--- | :--- |
| *"Namaste, my name is Raju"* | `introducing_name` | *"Namaste Raju ji, bahut pyara naam hai! Nenu gurtu... How can I assist?"* |
| *"Mujhe software demo kavali"* | `demo` | *"Sure Raju ji, nenu software demo schedule chestanu. Mee comfortable time and date cheppandi."* |
| *"Price entha?"* | `pricing` | *"Raju ji, our standard packages start from ₹9,999/month. Let's arrange a direct slot to discuss corporate discounts."* |
| *"Perfect, slot book karo"* | `booking` | *"Perfect Raju ji! Appointment slot coordinate chesam. Live call invite automatic ga push avtundi."* |
| *"Thank you very much"* | `thanking` | *"Welcome Raju ji! Anytime help kavali ante call cheyandi. Have a wonderful day!"* |
| *"Vellostha, bye"* | `goodbye` | *"Goodbye Raju ji, subhadinam! Feel free to restart the session later."* |

---

## 🧩 Troubleshooting & Browser Compatibility

### 🌐 Browser Support Checklist
- **Google Chrome (Desktop / Mobile)**: **Fully Supported (Recommended)**. SpeechRecognition and SpeechSynthesis work natively with high accuracy.
- **Microsoft Edge (Desktop)**: **Fully Supported**. High-quality online voices are available.
- **Mozilla Firefox**: SpeechRecognition is not enabled by default. We recommend using Chrome or Edge.
- **Apple Safari (iOS / macOS)**: Partially supported. Speech Recognition works after giving microphone access. Note that Safari sometimes requires an initial tap on the screen to trigger Text-to-Speech voices due to browser security restrictions.

### 🎙️ Troubleshooting Mic Permissions
- **Chrome**: Look at the address bar on the right. If you see a camera/microphone icon with a red cross, click it, choose *"Always allow http://localhost:5173 to access your microphone"*, and reload.
- **Windows Sound Settings**: Ensure that the correct default microphone is selected in Windows Settings (`Settings > System > Sound > Input`).
