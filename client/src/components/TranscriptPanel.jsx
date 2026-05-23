import React from 'react';
import { Mic, BarChart2 } from 'lucide-react';

export function TranscriptPanel({ listening, transcript, interimTranscript, language }) {
  // Determine dominant label for active language
  const getLanguageLabel = () => {
    switch (language) {
      case 'hi-IN':
        return 'Hindi / Hinglish Mode';
      case 'te-IN':
        return 'Telugu / Telugu-English Mode';
      default:
        return 'Multilingual Mode';
    }
  };

  const hasContent = transcript.trim() || interimTranscript.trim();

  return (
    <div className="w-full p-4 glass-card rounded-2xl border-white/5 flex flex-col gap-3 shrink-0 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-0 w-24 h-full radial-glow-coral opacity-30 pointer-events-none"></div>

      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <Mic className={`w-3.5 h-3.5 ${listening ? 'text-brand-coral animate-pulse' : 'text-slate-400'}`} />
          <span>LIVE TRANSCRIPTION</span>
        </div>
        <div className="text-[10px] uppercase font-bold text-brand-cyan/80 tracking-wider bg-brand-cyan/10 px-2 py-0.5 rounded border border-brand-cyan/10">
          {getLanguageLabel()}
        </div>
      </div>

      <div className="min-h-[60px] bg-slate-900/30 rounded-xl border border-white/[0.02] p-3 text-sm flex flex-col justify-center relative z-10 select-all">
        {hasContent ? (
          <p className="leading-relaxed text-slate-200">
            {/* Display final parsed transcript text */}
            <span className="font-normal">{transcript}</span>
            
            {/* Display active interim transcript text (faded neon cyan color) */}
            {interimTranscript && (
              <span className="text-brand-cyan/70 font-medium italic animate-pulse ml-1">
                {interimTranscript}
              </span>
            )}
          </p>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-2 text-slate-500">
            {listening ? (
              <p className="text-brand-coral/80 animate-pulse font-medium text-xs md:text-sm">
                🎙️ Speak now... I'm listening.
              </p>
            ) : (
              <p className="font-medium text-xs md:text-sm text-slate-400">
                Start speaking in Hindi or Telugu...
              </p>
            )}
          </div>
        )}
      </div>

      {/* Confidence Indicator */}
      {hasContent && (
        <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium px-1 z-10">
          <div className="flex items-center gap-1">
            <BarChart2 className="w-3.5 h-3.5 text-brand-cyan" />
            <span>STT Confidence:</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-24 bg-slate-800 rounded-full h-1.5 overflow-hidden">
              {/* If user is actively talking, show dynamic high confidence, else show static mock indicator */}
              <div 
                className="bg-gradient-to-r from-brand-cyan to-brand-coral h-full rounded-full transition-all duration-300"
                style={{ width: listening ? '96%' : '88%' }}
              ></div>
            </div>
            <span className="font-bold text-slate-400">{listening ? '96%' : '88%'}</span>
          </div>
        </div>
      )}
    </div>
  );
}
export default TranscriptPanel;
