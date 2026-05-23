import React from 'react';
import { motion } from 'framer-motion';
import { Bot, User, Volume2, Square, Globe, Tag } from 'lucide-react';

export function ChatBubble({ message, onReplay, onStopSpeaking, isCurrentlySpeaking }) {
  const isBot = message.role === 'bot';

  // Format timestamp (HH:MM AM/PM)
  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 20, stiffness: 260 }}
      className={`flex w-full gap-3 ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      {/* Bot Avatar */}
      {isBot && (
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-cyan to-violet-500 flex items-center justify-center shrink-0 border border-brand-cyan/20 shadow-md shadow-brand-cyan/10 mt-1 select-none">
          <Bot className="w-4.5 h-4.5 text-slate-950 font-bold" />
        </div>
      )}

      {/* Bubble Container */}
      <div className={`flex flex-col max-w-[85%] sm:max-w-[70%] gap-1.5`}>
        {/* Main Text Box */}
        <div
          className={`px-4 py-3 rounded-2xl border text-sm md:text-base leading-relaxed ${
            isBot
              ? 'bg-slate-900/80 border-white/5 rounded-tl-sm text-slate-100 shadow-md'
              : 'bg-brand-coral/10 border-brand-coral/20 rounded-tr-sm text-slate-200 shadow-sm'
          }`}
        >
          <p className="whitespace-pre-wrap">{message.text}</p>
        </div>

        {/* Message Metadata & Controls */}
        <div className={`flex items-center gap-2.5 text-[11px] text-slate-500 font-medium ${isBot ? 'justify-start' : 'justify-end'}`}>
          {/* Timestamp */}
          <span>{formatTime(message.timestamp)}</span>

          {/* Classification Tags (Only for Bot responses or user responses with detected intents) */}
          {message.intent && message.intent !== 'N/A' && (
            <span className="flex items-center gap-1 bg-slate-900/60 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider">
              <Tag className="w-2.5 h-2.5 text-brand-coral" />
              <span>{message.intent.replace('_', ' ')}</span>
            </span>
          )}

          {message.language && message.language !== 'N/A' && (
            <span className="flex items-center gap-0.5 text-slate-500 text-[10px]">
              <Globe className="w-3 h-3 text-slate-600" />
              <span className="capitalize">{message.language.replace('-mix', '')}</span>
            </span>
          )}

          {/* Inline Speech controls for Bot responses */}
          {isBot && (
            <div className="flex items-center gap-1.5 ml-1 border-l border-slate-800 pl-2">
              <button
                onClick={() => onReplay(message.text, message.language)}
                className={`p-1 rounded hover:bg-white/5 hover:text-slate-300 transition-colors ${
                  isCurrentlySpeaking ? 'text-brand-cyan animate-pulse' : 'text-slate-500'
                }`}
                title="Speak / Replay Response"
                aria-label="Replay voice response"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              {isCurrentlySpeaking && (
                <button
                  onClick={onStopSpeaking}
                  className="p-1 rounded hover:bg-white/5 text-brand-coral hover:text-brand-coral/80 transition-colors"
                  title="Stop Speaking"
                  aria-label="Stop speaking"
                >
                  <Square className="w-3 h-3 fill-current" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* User Avatar */}
      {!isBot && (
        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700 mt-1 select-none">
          <User className="w-4.5 h-4.5 text-slate-400" />
        </div>
      )}
    </motion.div>
  );
}
export default ChatBubble;
