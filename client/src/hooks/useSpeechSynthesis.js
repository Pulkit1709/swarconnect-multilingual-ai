import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom Hook for SpeechSynthesis (Text to Speech)
 * Correctly handles asynchronous voice loading and selects matching regional Indian voices.
 */
export function useSpeechSynthesis({ onStart, onEnd, onError }) {
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const utteranceRef = useRef(null);

  // Load voices and bind update listeners
  const loadVoices = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const allVoices = window.speechSynthesis.getVoices();
      setVoices(allVoices);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, [loadVoices]);

  // Cancel any active speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const cancelSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      if (onEnd) onEnd();
    }
  }, [onEnd]);

  /**
   * Finds the best voice match for a specific language code.
   */
  const findBestVoice = useCallback((langCode) => {
    const allVoices = window.speechSynthesis.getVoices();
    
    // 1. Try exact language match (e.g. hi-IN or te-IN)
    let matchedVoice = allVoices.find(v => v.lang.toLowerCase() === langCode.toLowerCase());
    
    // 2. Try partial match of language prefix (e.g., "te" for Telugu)
    if (!matchedVoice) {
      const prefix = langCode.split('-')[0].toLowerCase();
      matchedVoice = allVoices.find(v => v.lang.toLowerCase().startsWith(prefix));
    }

    // 3. Fallback to English India voice
    if (!matchedVoice) {
      matchedVoice = allVoices.find(v => v.lang.toLowerCase().includes('en-in') || v.name.toLowerCase().includes('india'));
    }

    // 4. Fallback to generic English
    if (!matchedVoice) {
      matchedVoice = allVoices.find(v => v.lang.toLowerCase().startsWith('en'));
    }

    // 5. Fallback to absolute system default
    if (!matchedVoice && allVoices.length > 0) {
      matchedVoice = allVoices.find(v => v.default) || allVoices[0];
    }

    return matchedVoice;
  }, []);

  /**
   * Speaks the given text using the selected voice parameters.
   */
  const speakText = useCallback((text, targetLang = 'hi-IN') => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      if (onError) onError('Speech synthesis is not supported on this browser.');
      return;
    }

    // Cancel current speech first
    window.speechSynthesis.cancel();

    if (!text) return;

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Determine best voice based on the response target language
      // If language has Telugu context, look for te-IN, otherwise hi-IN.
      let searchLang = 'hi-IN';
      if (targetLang.includes('telugu') || text.includes('peru') || text.includes('entha') || text.includes('kavali') || text.includes('garu')) {
        searchLang = 'te-IN';
      }

      const voice = findBestVoice(searchLang);
      if (voice) {
        utterance.voice = voice;
        // In case the voice doesn't match the browser language, adjust rate slightly for clarity
        if (voice.lang.startsWith('en')) {
          utterance.rate = 0.95; // Slower English for Indian mixed words
        } else {
          utterance.rate = 1.0;
        }
      }

      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        setSpeaking(true);
        if (onStart) onStart();
      };

      utterance.onend = () => {
        setSpeaking(false);
        if (onEnd) onEnd();
      };

      utterance.onerror = (event) => {
        console.error('SpeechSynthesis Utterance error:', event);
        setSpeaking(false);
        if (onEnd) onEnd();
        if (event.error !== 'interrupted') {
          if (onError) onError('Speech synthesis playback encountered an error.');
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error('Speech synthesis initialization failed:', e);
      setSpeaking(false);
      if (onEnd) onEnd();
      if (onError) onError('Could not speak response.');
    }
  }, [findBestVoice, onStart, onEnd, onError]);

  return {
    speaking,
    speak: speakText,
    cancel: cancelSpeech,
    voices
  };
}
export default useSpeechSynthesis;
