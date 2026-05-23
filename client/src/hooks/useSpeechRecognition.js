import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom Hook for Web Speech API Speech Recognition
 * Supports live interim text, regional language setting, and automated silence timeout triggers.
 */
export function useSpeechRecognition({ onResult, onError, defaultLanguage = 'hi-IN' }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [language, setLanguage] = useState(defaultLanguage);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const isIntentionalStop = useRef(false);

  // Check browser support on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
    }
  }, []);

  const resetSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    
    // Auto-stop listening after 4 seconds of silence if user stops talking
    silenceTimerRef.current = setTimeout(() => {
      if (listening && recognitionRef.current) {
        console.log('Silence timeout triggered. Auto-stopping...');
        recognitionRef.current.stop();
      }
    }, 4500);
  }, [listening]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, []);

  const stopSpeechRecognition = useCallback(() => {
    isIntentionalStop.current = true;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setListening(false);
    setInterimTranscript('');
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
  }, []);

  const startSpeechRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      if (onError) onError('Speech recognition is not supported in this browser. Try Chrome/Edge.');
      return;
    }

    // Stop any existing session
    if (listening) {
      stopSpeechRecognition();
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.continuous = false; // We want single-turn sentence captures for conversational flow
      rec.interimResults = true;
      rec.lang = language;

      rec.onstart = () => {
        setListening(true);
        setTranscript('');
        setInterimTranscript('');
        isIntentionalStop.current = false;
        resetSilenceTimer();
      };

      rec.onresult = (event) => {
        resetSilenceTimer();
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        if (final) {
          setTranscript((prev) => prev + final);
        }
        setInterimTranscript(interim);
      };

      rec.onerror = (event) => {
        console.error('Speech recognition error event:', event.error);
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        
        let errorMessage = 'An error occurred during speech recognition.';
        if (event.error === 'not-allowed') {
          errorMessage = 'Microphone permission denied. Please allow microphone access in settings.';
        } else if (event.error === 'no-speech') {
          errorMessage = 'No speech detected. Please speak into your microphone.';
        } else if (event.error === 'network') {
          errorMessage = 'Network connection failed. Verify internet access.';
        }
        
        setListening(false);
        if (onError) onError(errorMessage);
      };

      rec.onend = () => {
        setListening(false);
        setInterimTranscript('');
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        // Access final state transcript variables
        setTranscript((latestFinalTranscript) => {
          if (latestFinalTranscript.trim() && !isIntentionalStop.current) {
            if (onResult) {
              onResult(latestFinalTranscript.trim());
            }
          }
          return latestFinalTranscript;
        });
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (e) {
      console.error('Recognition startup crash:', e);
      if (onError) onError('Could not initialize speech recognition. Check system permissions.');
    }
  }, [language, listening, onResult, onError, stopSpeechRecognition, resetSilenceTimer]);

  const updateLanguage = useCallback((newLang) => {
    setLanguage(newLang);
    if (listening) {
      // Restart with new language settings
      stopSpeechRecognition();
      setTimeout(() => {
        startSpeechRecognition();
      }, 300);
    }
  }, [listening, startSpeechRecognition, stopSpeechRecognition]);

  return {
    listening,
    transcript,
    interimTranscript,
    isSupported,
    language,
    startSpeechRecognition,
    stopSpeechRecognition,
    updateLanguage
  };
}
export default useSpeechRecognition;
