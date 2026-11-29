import React from 'react';
import { CycleProvider } from './CycleContext';
import { SecurityProvider } from './SecurityContext';
import { SettingsProvider } from './SettingsContext';

export { useCycle } from './CycleContext';
export { useSecurity } from './SecurityContext';
export { useSettings } from './SettingsContext';

/** Order matters: cycle data depends on settings. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <SecurityProvider>
        <CycleProvider>{children}</CycleProvider>
      </SecurityProvider>
    </SettingsProvider>
  );
}
