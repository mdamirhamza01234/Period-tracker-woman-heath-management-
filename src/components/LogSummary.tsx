import React from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CRAMP_OPTIONS, FLOW_OPTIONS, MOOD_OPTIONS, WATER_TARGET } from '../constants/options';
import type { DailyLog } from '../types';

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <View className="flex-row items-center rounded-full bg-rose-50 border border-rose-100 px-3 py-1.5 mr-2 mb-2">{children}</View>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Compact read-only view of one day's log. */
export function LogSummary({ log }: { log: DailyLog }) {
  const { t } = useTranslation();
  const flow = FLOW_OPTIONS.find((f) => f.id === log.flow);
  const mood = MOOD_OPTIONS.find((m) => m.id === log.mood);
  const cramps = CRAMP_OPTIONS.find((c) => c.level === log.cramps);

  return (
    <View className="flex-row flex-wrap">
      {log.isPeriod ? (
        <Pill>
          <Text className="mr-1.5">{flow?.emoji ?? '🩸'}</Text>
          <Text className="text-sm font-medium text-stone-700">
            {flow ? t(`log.flow${cap(flow.id)}`) : t('calendar.kindPeriod')}
          </Text>
        </Pill>
      ) : null}
      {mood ? (
        <Pill>
          <Text className="mr-1.5">{mood.emoji}</Text>
          <Text className="text-sm font-medium text-stone-700">{t(`log.mood${cap(mood.id)}`)}</Text>
        </Pill>
      ) : null}
      {cramps && cramps.level > 0 ? (
        <Pill>
          <Text className="mr-1.5">{cramps.emoji}</Text>
          <Text className="text-sm font-medium text-stone-700">
            {t('log.cramps')}: {t(`log.cramp${cap(cramps.id)}`)}
          </Text>
        </Pill>
      ) : null}
      {log.water > 0 ? (
        <Pill>
          <Text className="mr-1.5">💧</Text>
          <Text className="text-sm font-medium text-stone-700">{t('common.glasses', { count: log.water, total: WATER_TARGET })}</Text>
        </Pill>
      ) : null}
      {log.vrat ? (
        <Pill>
          <Text className="mr-1.5">🪔</Text>
          <Text className="text-sm font-medium text-stone-700">{t('calendar.legendVrat')}</Text>
        </Pill>
      ) : null}
      {log.notes.trim() ? (
        <Text className="w-full text-sm text-stone-500 mt-1" numberOfLines={3}>
          “{log.notes.trim()}”
        </Text>
      ) : null}
    </View>
  );
}
