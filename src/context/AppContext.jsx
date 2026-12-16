import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEYS = {
  STARS: 'jol_stars',
  VOICEOVER: 'jol_voiceover_enabled',
  SFX: 'jol_sfx_enabled',
};

const AppContext = createContext(null);

function readStoredNumber(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readStoredBoolean(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [stars, setStars] = useState(() => readStoredNumber(STORAGE_KEYS.STARS, 0));
  const [voiceoverEnabled, setVoiceoverEnabled] = useState(() =>
    readStoredBoolean(STORAGE_KEYS.VOICEOVER, true)
  );
  const [sfxEnabled, setSfxEnabled] = useState(() =>
    readStoredBoolean(STORAGE_KEYS.SFX, true)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.STARS, String(stars));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [stars]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.VOICEOVER, String(voiceoverEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [voiceoverEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SFX, String(sfxEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [sfxEnabled]);

  const addStars = useCallback((amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    setStars((prev) => prev + amount);
  }, []);

  const resetStars = useCallback(() => {
    setStars(0);
  }, []);

  const toggleVoiceover = useCallback(() => {
    setVoiceoverEnabled((prev) => !prev);
  }, []);

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      stars,
      addStars,
      resetStars,
      voiceoverEnabled,
      toggleVoiceover,
      sfxEnabled,
      toggleSfx,
    }),
    [stars, addStars, resetStars, voiceoverEnabled, toggleVoiceover, sfxEnabled, toggleSfx]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return ctx;
}
