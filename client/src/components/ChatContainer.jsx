import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MessageSquare, Keyboard } from 'lucide-react';
import ChatBubble from './ChatBubble.jsx';

export function ChatContainer({ 
  messages, 
  status, 
  onReplay, 
  onStopSpeaking, 
  isSpeaking, 
  onSuggestionClick 
}) {
  const containerRef = useRef(null);

  // Auto scroll to bottom on message updates or status changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, status]);

  const suggestions = [
    { label: "Namaste, naa peru Raju", desc: "Introduce name" },
    { label: "Mujhe software demo kavali", desc: "Request product demo" },
    { label: "Price entha?", desc: "Inquire about cost" },
    { label: "Thank you", desc: "Send gratitude" }
  ];

  return (
    <div className="flex-1 w-full glass-card rounded-2xl border-white/5 flex flex-col overflow-hidden min-h-[300px]">
      {/* Container Header */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5 bg-slate-950/20 shrink-0">
        <MessageSquare className="w-4 h-4 text-brand-cyan" />
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Dialogue Interface</span>
      </div>

      {/* Message List area */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4 md:p-5 flex flex-col gap-4 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.length === 0 ? (
            // Empty State
            <motion.div 
              key="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center text-center p-4 py-8"
            >
              <div className="p-4 bg-slate-900/50 rounded-full border border-white/5 mb-4 text-brand-cyan/75 animate-bounce">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-200">Start speaking in Hindi or Telugu</h3>
              <p className="text-xs md:text-sm text-slate-400 max-w-sm mt-2 leading-relaxed">
                Click the microphone button to start speaking, or choose one of these quick demo prompts:
              </p>

              {/* Suggestions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mt-6">
                {suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSuggestionClick(sug.label)}
                    className="p-3 text-left bg-slate-900/40 hover:bg-slate-900/80 border border-white/5 hover:border-brand-cyan/30 rounded-xl transition-all duration-200 group flex items-start justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-300 group-hover:text-brand-cyan transition-colors">
                        "{sug.label}"
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium mt-1">
                        {sug.desc}
                      </div>
                    </div>
                    <Keyboard className="w-3.5 h-3.5 text-slate-600 group-hover:text-brand-cyan/70 mt-0.5 shrink-0" />
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            // Bubble List
            messages.map((msg, idx) => (
              <ChatBubble
                key={idx}
                message={msg}
                onReplay={onReplay}
                onStopSpeaking={onStopSpeaking}
                isCurrentlySpeaking={isSpeaking}
              />
            ))
          )}

          {/* Bot Typing/Processing indicator */}
          {status === 'processing' && (
            <motion.div
              key="typing-indicator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start gap-3 items-center"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-900 border border-brand-cyan/20 flex items-center justify-center shrink-0 animate-pulse">
                <Sparkles className="w-4.5 h-4.5 text-brand-cyan" />
              </div>
              <div className="bg-slate-900/50 border border-white/5 px-4 py-2.5 rounded-2xl rounded-tl-sm flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 bg-brand-cyan/80 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-brand-cyan/80 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-brand-cyan/80 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
export default ChatContainer;
