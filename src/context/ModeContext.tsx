import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_MODE, MODE_THEMES, isModeId, type ModeId, type ModeTheme } from '../constants/modes';
import { loadKV, saveKV } from '../db/repository';
import { useSettings } from './SettingsContext';

interface ModeContextValue {
  /** Which life stage the app is currently tailored to. */
  mode: ModeId;
  /** Colours for that mode — use these instead of hard-coded rose. */
  theme: ModeTheme;
  setMode: (mode: ModeId) => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

// A default value (instead of null) so components rendered outside the provider — e.g. the
// crash screen — still get the classic rose look rather than throwing.
const ModeContext = createContext<ModeContextValue>({
  mode: DEFAULT_MODE,
  theme: MODE_THEMES[DEFAULT_MODE],
  setMode: () => {},
  drawerOpen: false,
  openDrawer: () => {},
  closeDrawer: () => {},
});

const MODE_KEY = 'mode';

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const [mode, setModeState] = useState<ModeId>(DEFAULT_MODE);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const touched = useRef(false);

  // Restore the last chosen mode. A choice made before the load finished wins.
  useEffect(() => {
    let alive = true;
    loadKV(MODE_KEY)
      .then((stored) => {
        if (alive && !touched.current && isModeId(stored)) setModeState(stored);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // "Delete all data" puts the app back to the classic period mode.
  useEffect(() => {
    if (!settings.onboarded) {
      setModeState(DEFAULT_MODE);
      setDrawerOpen(false);
    }
  }, [settings.onboarded]);

  const setMode = useCallback((next: ModeId) => {
    touched.current = true;
    setModeState(next);
    saveKV(MODE_KEY, next).catch(() => {}); // not critical — the mode just resets next launch
  }, []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo<ModeContextValue>(
    () => ({ mode, theme: MODE_THEMES[mode], setMode, drawerOpen, openDrawer, closeDrawer }),
    [mode, setMode, drawerOpen, openDrawer, closeDrawer],
  );
  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode(): ModeContextValue {
  return useContext(ModeContext);
}
