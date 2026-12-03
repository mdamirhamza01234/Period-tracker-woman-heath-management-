import React from 'react';
import { CycleProvider } from './CycleContext';
import { ExtrasProvider } from './ExtrasContext';
import { ModeProvider } from './ModeContext';
import { SecurityProvider } from './SecurityContext';
import { SettingsProvider } from './SettingsContext';

export { useCycle } from './CycleContext';
export { useExtras } from './ExtrasContext';
export { useMode } from './ModeContext';
export { useSecurity } from './SecurityContext';
export { useSettings } from './SettingsContext';

/** Order matters: mode, extras and cycle data all depend on settings. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <SecurityProvider>
        <ModeProvider>
          <ExtrasProvider>
            <CycleProvider>{children}</CycleProvider>
          </ExtrasProvider>
        </ModeProvider>
      </SecurityProvider>
    </SettingsProvider>
  );
}
