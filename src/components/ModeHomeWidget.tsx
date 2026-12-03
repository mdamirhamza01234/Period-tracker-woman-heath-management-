import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MODE_EMOJI, MODE_ROUTE } from '../constants/modes';
import { useCycle, useExtras, useMode } from '../context';
import { diffDays } from '../utils/dates';
import { pregnancyProgress, upcomingOvulation, weeklyCounts } from '../utils/lifeStage';

/**
 * Home-screen card that changes with the active mode (hidden in the classic "period" mode,
 * where the cycle ring is the star). Tapping it opens the mode's detail screen.
 */
export function ModeHomeWidget() {
  const { t: tm } = useTranslation('menu');
  const router = useRouter();
  const { mode, theme } = useMode();
  const { today, prediction } = useCycle();
  const { extras } = useExtras();

  if (mode === 'period') return null;

  let headline = '';
  let sub = '';
  let percent: number | null = null;

  if (mode === 'pregnancy') {
    if (extras.dueDate) {
      const p = pregnancyProgress(extras.dueDate, today);
      headline = tm('home.weekOf', { week: p.currentWeek });
      sub = p.daysLeft > 0 ? tm('home.daysLeft', { count: p.daysLeft }) : p.daysLeft === 0 ? tm('pregnancy.dueToday') : tm('pregnancy.overdue', { count: -p.daysLeft });
      percent = p.percent;
    } else {
      headline = tm('setUp');
      sub = tm('home.pregnancyNeedsSetup');
    }
  } else if (mode === 'ovulation') {
    if (prediction) {
      const days = diffDays(upcomingOvulation(prediction.ovulation, prediction.cycleLength, today), today);
      headline = days > 0 ? tm('home.ovulationIn', { count: days }) : days === 0 ? tm('ovulation.isToday') : tm('ovulation.wasYesterday');
    } else {
      headline = tm('ovulation.countdownTitle');
      sub = tm('ovulation.needData');
    }
  } else if (mode === 'perimenopause') {
    const week = weeklyCounts(extras.hotFlashes.map((h) => h.date), today, 8)[7];
    headline = tm('home.hotThisWeek', { count: week });
    sub = tm('peri.hotHint');
  } else {
    const n = extras.symptoms[today]?.length ?? 0;
    headline = n > 0 ? tm('home.symptomsToday', { count: n }) : tm('symptoms.gridTitle');
    sub = n > 0 ? tm('openDetails') : tm('home.noSymptomsToday');
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${tm(`modes.${mode}.title`)}. ${headline}. ${sub}`}
      onPress={() => router.push(MODE_ROUTE(mode))}
      className="mb-4 rounded-3xl p-5 active:opacity-80"
      style={{ backgroundColor: theme.soft }}
    >
      <View className="flex-row items-center">
        <Text style={{ fontSize: 44 }}>{MODE_EMOJI[mode]}</Text>
        <View className="ml-4 flex-1">
          <Text className="text-xs font-bold uppercase" style={{ color: theme.ink }}>
            {tm(`modes.${mode}.title`)}
          </Text>
          <Text className="mt-0.5 text-2xl font-extrabold" style={{ color: theme.ink }}>
            {headline}
          </Text>
          {sub ? <Text className="mt-0.5 text-sm text-stone-700">{sub}</Text> : null}
        </View>
        <Text className="text-3xl" style={{ color: theme.accent }}>
          ›
        </Text>
      </View>
      {percent !== null ? (
        <View className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/70">
          <View style={{ width: `${percent}%`, height: '100%', backgroundColor: theme.accent }} />
        </View>
      ) : null}
    </Pressable>
  );
}
