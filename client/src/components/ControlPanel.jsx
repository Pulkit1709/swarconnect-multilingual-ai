import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Send, Globe, Languages, Keyboard, X } from 'lucide-react';

export function ControlPanel({ 
  listening, 
  status, 
  onStart, 
  onStop, 
  activeLang, 
  onLangChange, 
  onTextSubmit 
}) {
  const [showTextInput, setShowTextInput] = useState(false);
  const [inputText, setInputText] = useState('');

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      onTextSubmit(inputText.trim());
      setInputText('');
    }
  };

  // Get current color schemes for status states
  const getMicColor = () => {
    if (status === 'listening') return 'from-brand-coral to-red-500 shadow-brand-coral/45';
    if (status === 'processing') return 'from-brand-cyan to-indigo-500 shadow-brand-cyan/25 animate-pulse';
    if (status === 'speaking') return 'from-violet-500 to-indigo-600 shadow-violet-500/25';
    return 'from-slate-800 to-slate-900 shadow-black/40 border border-white/5 hover:border-brand-cyan/20';
  };

  return (
    <div className="w-full flex flex-col items-center gap-4 py-4 px-6 glass-card rounded-2xl border-white/5 shrink-0 z-10">
      {/* Upper Control Bar: Language Selection & Text Input Toggle */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
        {/* Language Tabs */}
        <div className="flex items-center gap-1 bg-slate-950/50 p-1 rounded-xl border border-white/5">
          <button
            onClick={() => onLangChange('hi-IN')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
              activeLang === 'hi-IN'
                ? 'bg-gradient-to-r from-brand-coral/20 to-brand-coral/10 text-brand-coral border border-brand-coral/20 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>हिन्दी / Hinglish</span>
          </button>
          
          <button
            onClick={() => onLangChange('te-IN')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
              activeLang === 'te-IN'
                ? 'bg-gradient-to-r from-brand-cyan/20 to-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>తెలుగు / English</span>
          </button>
        </div>

        {/* Text Input Toggle */}
        <button
          onClick={() => setShowTextInput(!showTextInput)}
          className={`p-2 rounded-xl transition-all duration-200 border ${
            showTextInput
              ? 'bg-brand-cyan/15 border-brand-cyan/30 text-brand-cyan shadow-sm shadow-brand-cyan/10'
              : 'bg-slate-900 hover:bg-slate-800 border-white/5 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle Manual Text Keyboard"
          aria-label="Toggle text entry field"
        >
          {showTextInput ? <X className="w-4.5 h-4.5" /> : <Keyboard className="w-4.5 h-4.5" />}
        </button>
      </div>

      {/* Manual Text Input Field (revealed on button toggle) */}
      {showTextInput && (
        <motion.form 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleTextSubmit}
          className="w-full flex gap-2 items-center"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={activeLang === 'hi-IN' ? "Type here (e.g. Namaste, mera naam Raju hai)..." : "Type here (e.g. Namaskaram, naa peru Raju)..."}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm glass-input text-slate-100 placeholder:text-slate-500 font-medium"
            disabled={status === 'processing'}
          />
          <button
            type="submit"
            className="p-2.5 rounded-xl bg-gradient-to-r from-brand-cyan to-indigo-500 text-slate-950 font-bold hover:shadow-lg hover:shadow-brand-cyan/20 transition-all duration-200 disabled:opacity-50 shrink-0"
            disabled={!inputText.trim() || status === 'processing'}
          >
            <Send className="w-4 h-4" />
          </button>
        </motion.form>
      )}

      {/* Main Microphone Button Area */}
      <div className="flex flex-col items-center gap-2 py-2">
        <div className="relative">
          {/* Wave pulse ripples when listening */}
          {listening && (
            <>
              <div className="absolute inset-0 rounded-full bg-brand-coral opacity-25 animate-ping -z-10 scale-125"></div>
              <div className="absolute inset-0 rounded-full bg-brand-coral opacity-15 animate-ping -z-10 scale-150" style={{ animationDelay: '500ms' }}></div>
            </>
          )}

          <button
            onClick={listening ? onStop : onStart}
            className={`w-20 h-20 rounded-full flex items-center justify-center bg-gradient-to-br shadow-xl transition-all duration-300 relative focus:outline-none z-10 ${getMicColor()}`}
            style={{ touchAction: 'manipulation' }}
            aria-label={listening ? "Stop recording speech" : "Start recording speech"}
          >
            {listening ? (
              <MicOff className="w-8 h-8 text-white animate-pulse" />
            ) : (
              <Mic className={`w-8 h-8 ${status === 'idle' ? 'text-brand-cyan hover:text-white' : 'text-white'}`} />
            )}
          </button>
        </div>

        <div className="text-center mt-1">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
            {listening ? 'Tap to Stop Listening' : 'Tap Mic to Speak'}
          </p>
        </div>
      </div>
    </div>
  );
}
export default ControlPanel;
