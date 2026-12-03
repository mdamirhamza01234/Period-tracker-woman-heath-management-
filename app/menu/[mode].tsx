import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { isModeId } from '../../src/constants/modes';
import { CycleSymptomsScreen } from '../../src/screens/menu/CycleSymptomsScreen';
import { OvulationTrackerScreen } from '../../src/screens/menu/OvulationTrackerScreen';
import { PeriMenopauseScreen } from '../../src/screens/menu/PeriMenopauseScreen';
import { PeriodTrackerScreen } from '../../src/screens/menu/PeriodTrackerScreen';
import { PregnancyTrackerScreen } from '../../src/screens/menu/PregnancyTrackerScreen';

/** One route for all five hamburger-menu screens: /menu/period, /menu/ovulation, … */
export default function MenuModeRoute() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  if (!isModeId(mode)) return <Redirect href="/" />;
  switch (mode) {
    case 'period':
      return <PeriodTrackerScreen />;
    case 'ovulation':
      return <OvulationTrackerScreen />;
    case 'pregnancy':
      return <PregnancyTrackerScreen />;
    case 'perimenopause':
      return <PeriMenopauseScreen />;
    case 'symptoms':
      return <CycleSymptomsScreen />;
  }
}
