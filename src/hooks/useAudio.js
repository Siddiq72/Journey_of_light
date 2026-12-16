import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppContext';

/**
 * Clean audio hook supporting optional audio files, Web Speech API fallback,
 * and subtle Web Audio API sound effects respecting global voiceover/SFX toggles.
 */
export function useAudio() {
  const { voiceoverEnabled, sfxEnabled } = useAppState();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const fallbackTimerRef = useRef(null);
  const audioElRef = useRef(null);

  const stopSpeech = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      audioElRef.current = null;
    }
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speechSynthesis errors
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  const speak = useCallback(
    (text, { lang = 'ar-SA', rate = 0.85, audioUrl = null, ignoreMute = false } = {}) => {
      if (!ignoreMute && !voiceoverEnabled) {
        return false;
      }

      stopSpeech();
      setIsSpeaking(true);

      const finishSpeaking = () => {
        if (fallbackTimerRef.current) {
          clearTimeout(fallbackTimerRef.current);
          fallbackTimerRef.current = null;
        }
        setIsSpeaking(false);
      };

      const speakWithWebSpeech = () => {
        let spoke = false;
        try {
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = rate;
            utterance.onend = finishSpeaking;
            utterance.onerror = finishSpeaking;
            window.speechSynthesis.speak(utterance);
            spoke = true;
            // Safety fallback in case browser speech engine hangs without firing onend
            fallbackTimerRef.current = setTimeout(finishSpeaking, 4000);
          }
        } catch {
          spoke = false;
        }

        if (!spoke) {
          fallbackTimerRef.current = setTimeout(finishSpeaking, 1400);
        }
        return spoke;
      };

      if (audioUrl) {
        try {
          const audio = new Audio(audioUrl);
          audioElRef.current = audio;
          audio.onended = finishSpeaking;
          audio.onerror = () => {
            speakWithWebSpeech();
          };
          audio.play().catch(() => {
            speakWithWebSpeech();
          });
          return true;
        } catch {
          return speakWithWebSpeech();
        }
      }

      return speakWithWebSpeech();
    },
    [voiceoverEnabled, stopSpeech]
  );

  const playSfx = useCallback(
    (type = 'tap') => {
      if (!sfxEnabled) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        if (type === 'star') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.start(now);
          osc.stop(now + 0.28);
        } else if (type === 'correct') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(587.33, now);
          osc.frequency.setValueAtTime(783.99, now + 0.08);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.start(now);
          osc.stop(now + 0.24);
        } else if (type === 'wrong') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(260, now);
          osc.frequency.exponentialRampToValueAtTime(196, now + 0.16);
          gain.gain.setValueAtTime(0.07, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.22);
        } else if (type === 'tick') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(760, now);
          osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
          gain.gain.setValueAtTime(0.035, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
          osc.start(now);
          osc.stop(now + 0.03);
        } else {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          gain.gain.setValueAtTime(0.05, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.start(now);
          osc.stop(now + 0.08);
        }
        osc.onended = () => {
          ctx.close().catch(() => {});
        };
      } catch {
        // Ignore AudioContext restriction errors
      }
    },
    [sfxEnabled]
  );

  return {
    isSpeaking,
    speak,
    stopSpeech,
    playSfx,
    voiceoverEnabled,
    sfxEnabled,
  };
}
