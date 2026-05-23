import React, { useEffect, useRef } from 'react';

/**
 * Premium Voice Visualizer using HTML5 Canvas.
 * Generates beautiful, custom multi-layered waveforms matching the status (idle, listening, processing, speaking).
 * Gracefully switches between mathematical simulations and actual microphone audio node frequency rendering.
 */
export function VoiceVisualizer({ status, audioStream }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const sourceRef = useRef(null);

  // Setup Web Audio API when stream is available
  useEffect(() => {
    if (!audioStream) {
      cleanupAudioContext();
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContextClass();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;

      const source = audioCtx.createMediaStreamSource(audioStream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;
      dataArrayRef.current = dataArray;
      sourceRef.current = source;
    } catch (e) {
      console.warn('Could not initialize Web Audio Analyser, falling back to simulated wave:', e);
    }

    return () => {
      cleanupAudioContext();
    };
  }, [audioStream]);

  const cleanupAudioContext = () => {
    if (sourceRef.current) sourceRef.current.disconnect();
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    audioContextRef.current = null;
    analyserRef.current = null;
    dataArrayRef.current = null;
    sourceRef.current = null;
  };

  // Canvas drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let phase = 0;

    // Handle high DPI displays
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const draw = () => {
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;

      ctx.clearRect(0, 0, w, h);

      // Extract real audio volume if analyzer is available
      let audioVolume = 0;
      if (analyserRef.current && dataArrayRef.current) {
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        let sum = 0;
        for (let i = 0; i < dataArrayRef.current.length; i++) {
          sum += dataArrayRef.current[i];
        }
        audioVolume = sum / dataArrayRef.current.length / 255; // Normalized 0-1
      }

      phase += 0.08; // Control wave velocity

      if (status === 'idle') {
        // Flat, slightly vibrating wave (breathing line)
        drawSineWave(ctx, w, h, {
          amplitude: 4,
          frequency: 0.015,
          phase: phase * 0.4,
          color: 'rgba(148, 163, 184, 0.25)', // Muted Slate
          lineWidth: 2
        });
        drawSineWave(ctx, w, h, {
          amplitude: 2,
          frequency: 0.025,
          phase: -phase * 0.3,
          color: 'rgba(148, 163, 184, 0.15)',
          lineWidth: 1.5
        });
      } 
      
      else if (status === 'listening') {
        // High energy wave, reacting to microphone input if active
        const dynamicAmp = audioVolume ? 10 + audioVolume * 60 : 25;
        const dynamicFreq = audioVolume ? 0.02 + audioVolume * 0.02 : 0.02;

        // Layer 1: Electric Cyan
        drawSineWave(ctx, w, h, {
          amplitude: dynamicAmp,
          frequency: dynamicFreq,
          phase: phase,
          color: 'rgba(0, 242, 254, 0.65)',
          lineWidth: 3,
          blur: true
        });

        // Layer 2: Neon Coral
        drawSineWave(ctx, w, h, {
          amplitude: dynamicAmp * 0.7,
          frequency: dynamicFreq * 1.3,
          phase: -phase * 0.9 + 1.5,
          color: 'rgba(255, 107, 107, 0.5)',
          lineWidth: 2
        });

        // Layer 3: Deep Violet
        drawSineWave(ctx, w, h, {
          amplitude: dynamicAmp * 0.4,
          frequency: dynamicFreq * 0.7,
          phase: phase * 0.6 + 3.0,
          color: 'rgba(139, 92, 246, 0.4)',
          lineWidth: 1.5
        });
      } 
      
      else if (status === 'processing') {
        // Concentrated looping radar dots or busy scanner bars
        const pulse = Math.sin(phase * 1.5) * 15 + 15;
        
        ctx.fillStyle = 'rgba(0, 242, 254, 0.08)';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 45 + pulse * 0.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(0, 242, 254, 0.4)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 35 + Math.sin(phase * 1.2) * 10, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 107, 107, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 20 + Math.cos(phase * 1.2) * 8, 0, Math.PI * 2);
        ctx.stroke();

        // Moving search rings
        for (let i = 0; i < 4; i++) {
          const angle = phase + (i * Math.PI) / 2;
          const x = w / 2 + Math.cos(angle) * 35;
          const y = h / 2 + Math.sin(angle) * 35;
          ctx.fillStyle = 'rgba(0, 242, 254, 0.8)';
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } 
      
      else if (status === 'speaking') {
        // Softer harmonic waves
        const speakAmp = 18 + Math.sin(phase * 1.5) * 6;

        // Layer 1: Coral speaking response accent
        drawSineWave(ctx, w, h, {
          amplitude: speakAmp,
          frequency: 0.015,
          phase: phase * 0.7,
          color: 'rgba(255, 107, 107, 0.65)',
          lineWidth: 3,
          blur: true
        });

        // Layer 2: Violet accent
        drawSineWave(ctx, w, h, {
          amplitude: speakAmp * 0.6,
          frequency: 0.022,
          phase: -phase * 0.8 + 2.0,
          color: 'rgba(139, 92, 246, 0.45)',
          lineWidth: 2
        });
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [status]);

  /**
   * Helper to draw a single smooth mathematical sine wave across the canvas width
   */
  const drawSineWave = (ctx, w, h, config) => {
    const { amplitude, frequency, phase, color, lineWidth, blur = false } = config;

    ctx.save();
    
    if (blur) {
      ctx.shadowBlur = 12;
      ctx.shadowColor = color;
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();

    const centerY = h / 2;

    for (let x = 0; x < w; x++) {
      // Fade amplitude at boundaries for smooth canvas edge entry
      const edgeDecay = Math.sin((x / w) * Math.PI);
      const y = centerY + Math.sin(x * frequency + phase) * amplitude * edgeDecay;

      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.stroke();
    ctx.restore();
  };

  return (
    <div className="relative w-full h-32 md:h-36 bg-slate-950/40 rounded-2xl border border-white/5 overflow-hidden shadow-inner flex items-center justify-center shrink-0">
      {/* Dynamic Grid Background Layer */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none"></div>
      
      {/* Canvas Layer */}
      <canvas ref={canvasRef} className="w-full h-full block z-10" />

      {/* Decorative center micro-microphone icon border */}
      {status === 'processing' && (
        <div className="absolute z-20 text-[10px] font-bold text-brand-cyan/60 uppercase tracking-widest animate-pulse pointer-events-none">
          Thinking
        </div>
      )}
    </div>
  );
}
export default VoiceVisualizer;
