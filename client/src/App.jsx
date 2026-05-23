import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, VolumeX, Sparkles, Volume2 } from 'lucide-react';
import Header from './components/Header.jsx';
import VoiceVisualizer from './components/VoiceVisualizer.jsx';
import TranscriptPanel from './components/TranscriptPanel.jsx';
import ChatContainer from './components/ChatContainer.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import LogViewer from './components/LogViewer.jsx';
import Toast from './components/Toast.jsx';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis.js';
import { sendMessageToBot, fetchLogs, clearLogs as apiClearLogs } from './services/api.js';

export function App() {
  // --- Persistent States (backed by LocalStorage) ---
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('swarconnect_messages');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [context, setContext] = useState(() => {
    const saved = localStorage.getItem('swarconnect_context');
    return saved ? JSON.parse(saved) : { userName: null, previousIntent: null, currentIntent: null, topic: null };
  });

  // --- Dynamic System States ---
  const [status, setStatus] = useState('idle'); // idle | listening | processing | speaking | error
  const [logs, setLogs] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [toastType, setToastType] = useState('error');
  const [audioStream, setAudioStream] = useState(null);

  const microphoneStreamRef = useRef(null);

  // --- Sync storage changes ---
  useEffect(() => {
    localStorage.setItem('swarconnect_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('swarconnect_context', JSON.stringify(context));
  }, [context]);

  // --- Sync Server Logs on Mount ---
  useEffect(() => {
    syncLogs();
  }, []);

  const syncLogs = async () => {
    try {
      const serverLogs = await fetchLogs();
      setLogs(serverLogs);
    } catch (e) {
      console.warn('Could not sync logs from backend server:', e);
    }
  };

  // --- Toast Trigger Helper ---
  const triggerToast = (msg, type = 'error') => {
    setErrorMessage(msg);
    setToastType(type);
  };

  // --- Voice Synthesis (TTS) Setup ---
  const { speak, cancel: stopSpeaking, speaking: isCurrentlySpeaking } = useSpeechSynthesis({
    onStart: () => {
      setStatus('speaking');
    },
    onEnd: () => {
      setStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
    },
    onError: (err) => {
      triggerToast(err);
      setStatus('idle');
    }
  });

  // --- core dialogue processor (Express Backend Integration) ---
  const processInputQuery = useCallback(async (text) => {
    setStatus('processing');
    
    // Stop speaking if currently speaking
    stopSpeaking();

    // 1. Log query locally first
    const userMessage = {
      role: 'user',
      text,
      timestamp: new Date().toISOString()
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      // 2. Transmit to backend
      const result = await sendMessageToBot(text, context);
      
      // 3. Update memory context
      setContext(result.context);

      // 4. Log Bot response locally
      const botMessage = {
        role: 'bot',
        text: result.responseText,
        intent: result.intent,
        language: result.language,
        timestamp: new Date().toISOString()
      };
      setMessages((prev) => [...prev, botMessage]);

      // 5. Trigger Text To Speech
      setStatus('speaking');
      speak(result.responseText, result.language);

      // 6. Refresh backend logs on terminal panel
      await syncLogs();

    } catch (error) {
      console.error('Failed to process message:', error);
      triggerToast('Network connection failed. Backend server may be offline.');
      setStatus('idle');
    }
  }, [context, speak, stopSpeaking]);

  // --- Speech Recognition (STT) Setup ---
  const {
    listening,
    transcript,
    interimTranscript,
    isSupported: isSttSupported,
    language: activeLanguage,
    startSpeechRecognition,
    stopSpeechRecognition,
    updateLanguage
  } = useSpeechRecognition({
    defaultLanguage: 'hi-IN',
    onResult: (finalText) => {
      // Release microphone tracks immediately when final text is captured
      releaseMicrophone();
      processInputQuery(finalText);
    },
    onError: (err) => {
      releaseMicrophone();
      triggerToast(err);
      setStatus('idle');
    }
  });

  // --- Microphone Media Handler ---
  const requestMicrophone = async () => {
    // Cancel any active TTS playback
    stopSpeaking();
    
    try {
      // Request active media stream for Canvas Voice visualizer calculations
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      microphoneStreamRef.current = stream;
      setAudioStream(stream);
      setStatus('listening');
      startSpeechRecognition();
    } catch (e) {
      console.error('Microphone stream access error:', e);
      triggerToast('Microphone access denied. Enable permissions in settings.');
      setStatus('idle');
    }
  };

  const releaseMicrophone = () => {
    if (microphoneStreamRef.current) {
      microphoneStreamRef.current.getTracks().forEach((track) => track.stop());
      microphoneStreamRef.current = null;
    }
    setAudioStream(null);
  };

  const handleStopListening = () => {
    stopSpeechRecognition();
    releaseMicrophone();
    setStatus('idle');
  };

  // --- Action Handler Buttons ---
  const handleSuggestionClick = (phrase) => {
    processInputQuery(phrase);
  };

  const handleTextSubmit = (typedText) => {
    processInputQuery(typedText);
  };

  const handleResetSession = () => {
    stopSpeaking();
    handleStopListening();
    setMessages([]);
    setContext({ userName: null, previousIntent: null, currentIntent: null, topic: null });
    localStorage.removeItem('swarconnect_messages');
    localStorage.removeItem('swarconnect_context');
    triggerToast('Session data reset successfully.', 'success');
  };

  const handleClearLogs = async () => {
    try {
      await apiClearLogs();
      setLogs([]);
      triggerToast('Persistent logs cleared.', 'success');
    } catch (e) {
      triggerToast('Could not clear logs on server.');
    }
  };

  // --- Synchronize mic status with actual STT hooks ---
  useEffect(() => {
    if (listening && status !== 'listening') {
      setStatus('listening');
    } else if (!listening && status === 'listening') {
      setStatus('idle');
    }
  }, [listening, status]);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center p-3 md:p-6 overflow-x-hidden bg-slate-950">
      
      {/* Dynamic Background Neon Light Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] radial-glow-cyan opacity-40 pointer-events-none -z-10"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] radial-glow-coral opacity-30 pointer-events-none -z-10"></div>

      {/* Main Grid Wrapper */}
      <div className="w-full max-w-6xl flex-1 flex flex-col gap-4 md:gap-5 z-10">
        
        {/* HERO HEADER */}
        <Header status={status} />

        {/* Dashboard Panels Layout */}
        <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 items-stretch">
          
          {/* LEFT COLUMN: Voice Assistant UI Controls & Feed (8/12 width) */}
          <div className="lg:col-span-8 flex flex-col gap-4 md:gap-5 h-full">
            {/* Visual audio wave monitor */}
            <VoiceVisualizer status={status} audioStream={audioStream} />

            {/* Conversation list */}
            <ChatContainer 
              messages={messages} 
              status={status}
              onReplay={(txt, lang) => {
                setStatus('speaking');
                speak(txt, lang);
              }}
              onStopSpeaking={stopSpeaking}
              isSpeaking={isCurrentlySpeaking}
              onSuggestionClick={handleSuggestionClick}
            />

            {/* Live speech interim window */}
            <TranscriptPanel 
              listening={listening} 
              transcript={transcript} 
              interimTranscript={interimTranscript} 
              language={activeLanguage}
            />

            {/* Microphones controls, manual text & language selection */}
            <ControlPanel 
              listening={listening}
              status={status}
              onStart={requestMicrophone}
              onStop={handleStopListening}
              activeLang={activeLanguage}
              onLangChange={updateLanguage}
              onTextSubmit={handleTextSubmit}
            />
          </div>

          {/* RIGHT COLUMN: Monospace Logging Monitor Console (4/12 width) */}
          <div className="lg:col-span-4 flex flex-col gap-4 h-full">
            {/* Session Management Widget Card */}
            <div className="glass-card p-5 rounded-2xl border-white/5 flex flex-col gap-3.5 shrink-0 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-full radial-glow-cyan opacity-25 pointer-events-none"></div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-cyan" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Context Memory Variables</h4>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-slate-950/50 p-2.5 rounded-xl border border-white/[0.02]">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">UserName</div>
                  <div className="text-brand-cyan font-bold truncate mt-1">
                    {context.userName || 'N/A'}
                  </div>
                </div>
                <div className="bg-slate-950/50 p-2.5 rounded-xl border border-white/[0.02]">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Last Intent</div>
                  <div className="text-brand-coral font-bold truncate mt-1">
                    {context.currentIntent || 'N/A'}
                  </div>
                </div>
              </div>

              {/* Utility session modifiers */}
              <div className="flex gap-2 mt-1">
                <button
                  onClick={handleResetSession}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 hover:border-white/10 text-slate-300 font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-1.5"
                  title="Wipe Local storage data & active state variables"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-brand-coral" />
                  <span>Reset Session</span>
                </button>
                
                {isCurrentlySpeaking && (
                  <button
                    onClick={stopSpeaking}
                    className="py-2 px-3 rounded-xl bg-red-950/30 hover:bg-red-950/50 border border-red-900/30 text-red-300 font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-1.5 shrink-0"
                    title="Mute bot speaker synthesis"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Mute Bot</span>
                  </button>
                )}
              </div>
            </div>

            {/* Persistent Terminal Log File Console */}
            <LogViewer logs={logs} onClearLogs={handleClearLogs} />
          </div>

        </div>

      </div>

      {/* Pop-up Toast Alert */}
      <Toast 
        message={errorMessage} 
        type={toastType} 
        onClose={() => setErrorMessage('')} 
      />
    </div>
  );
}
export default App;
