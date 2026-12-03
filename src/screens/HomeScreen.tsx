import React, { useMemo } from 'react';
import { Switch, Text, View } from 'react-native';
import { Alert } from '../utils/dialog';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Badge } from '../components/Chip';
import { Button } from '../components/Button';
import { Card, SectionTitle } from '../components/Card';
import { LogSummary } from '../components/LogSummary';
import { ModeHomeWidget } from '../components/ModeHomeWidget';
import { ProgressRing, type RingSegment } from '../components/ProgressRing';
import { Screen } from '../components/Screen';
import { COLORS } from '../constants/options';
import { useCycle, useMode } from '../context';
import { useDateFormat } from '../localization/format';
import type { Phase } from '../types';
import { addDays, diffDays } from '../utils/dates';
import { emptyLog } from '../utils/logs';

const PHASE_TONE: Record<Phase, 'rose' | 'violet' | 'amber' | 'stone' | 'green'> = {
  menstrual: 'rose',
  follicular: 'green',
  fertile: 'violet',
  ovulation: 'violet',
  luteal: 'amber',
  late: 'stone',
};

export function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { short, long } = useDateFormat();
  const { today, prediction, stats, logsByDate, saveLog } = useCycle();
  const { mode } = useMode();

  const todayLog = logsByDate.get(today);

  const segments = useMemo<RingSegment[]>(() => {
    if (!prediction) return [];
    const periodEnd = stats.periodLength;
    const fStart = Math.max(periodEnd, diffDays(prediction.fertileStart, prediction.lastStart));
    const fEnd = diffDays(prediction.fertileEnd, prediction.lastStart) + 1;
    return [
      { from: 0, to: periodEnd, color: COLORS.rose400 },
      { from: fStart, to: fEnd, color: COLORS.violet400 },
    ];
  }, [prediction, stats.periodLength]);

  const toggleVrat = async (value: boolean) => {
    try {
      await saveLog({ ...(todayLog ?? emptyLog(today)), vrat: value });
    } catch {
      Alert.alert(t('common.error'), t('log.saveError'));
    }
  };

  const tips = useMemo(() => {
    if (!prediction) return [] as string[];
    return t(`insights.phaseTips.${prediction.phase}`, { returnObjects: true }) as unknown as string[];
  }, [prediction, t]);
  const tip = tips.length ? tips[Number(today.slice(8)) % tips.length] : null;

  const renderRingCenter = () => {
    if (!prediction) return null;
    let big: string;
    let label: string;
    let sub: string | null = null;

    if (prediction.inPeriod) {
      big = String(prediction.cycleDay);
      label = t('home.periodDay');
      const expectedEnd = addDays(prediction.lastStart, stats.periodLength - 1);
      if (expectedEnd >= today) sub = t('home.expectedEnd', { date: short(expectedEnd) });
    } else if (prediction.isLate) {
      big = String(prediction.daysLate);
      label = t('home.daysLate', { count: prediction.daysLate });
    } else if (prediction.daysUntilNext === 0) {
      big = '🩸';
      label = t('home.dueToday');
    } else {
      big = String(prediction.daysUntilNext);
      label = t('home.daysLeft', { count: prediction.daysUntilNext });
      sub = t('home.nextPeriod', { date: short(prediction.nextStart) });
    }

    return (
      <View className="items-center" accessible accessibilityLabel={`${big} ${label}${sub ? `. ${sub}` : ''}`}>
        <Text className="text-6xl font-extrabold text-rose-500" numberOfLines={1} adjustsFontSizeToFit>
          {big}
        </Text>
        <Text className="mt-1 text-center text-base font-semibold text-stone-700">{label}</Text>
        {sub ? <Text className="mt-1 text-center text-xs text-stone-500">{sub}</Text> : null}
      </View>
    );
  };

  return (
    <Screen menu>
      <View className="mb-4">
        <Text className="text-2xl font-bold text-stone-800">{t('home.greeting')}</Text>
        <Text className="text-base text-stone-500">{long(today)}</Text>
      </View>

      <ModeHomeWidget />

      {mode === 'pregnancy' ? null : prediction ? (
        <Card className="items-center py-6">
          <ProgressRing
            size={264}
            strokeWidth={22}
            total={Math.max(prediction.cycleLength, stats.periodLength + 1)}
            segments={segments}
            marker={Math.min(prediction.cycleDay - 1, prediction.cycleLength - 1)}
          >
            {renderRingCenter()}
          </ProgressRing>

          <View className="mt-5 flex-row flex-wrap items-center justify-center" style={{ gap: 8 }}>
            <Badge label={t(`phase.${prediction.phase}`)} tone={PHASE_TONE[prediction.phase]} />
            <Badge label={t('home.cycleDay', { count: prediction.cycleDay })} tone="stone" />
          </View>

          {prediction.fertileNow ? (
            <Text className="mt-3 text-center text-sm font-semibold text-violet-700">💜 {t('home.fertileNow')}</Text>
          ) : !prediction.isLate && !prediction.inPeriod && prediction.daysToFertile > 0 ? (
            <View className="mt-3 items-center">
              <Text className="text-center text-sm font-semibold text-violet-700">
                {t('home.fertileIn', { count: prediction.daysToFertile })}
              </Text>
              <Text className="text-center text-xs text-stone-500">
                {t('home.fertileRange', { from: short(prediction.fertileStart), to: short(prediction.fertileEnd) })}
              </Text>
            </View>
          ) : null}

          {prediction.isLate ? (
            <Text className="mt-3 text-center text-sm text-stone-600">{t('home.lateNote')}</Text>
          ) : null}

          <View className="mt-4 flex-row" style={{ gap: 16 }}>
            <View className="flex-row items-center">
              <View className="mr-1.5 h-3 w-3 rounded-full bg-rose-400" />
              <Text className="text-xs text-stone-500">{t('home.legendPeriod')}</Text>
            </View>
            <View className="flex-row items-center">
              <View className="mr-1.5 h-3 w-3 rounded-full bg-violet-400" />
              <Text className="text-xs text-stone-500">{t('home.legendFertile')}</Text>
            </View>
          </View>
        </Card>
      ) : (
        <Card className="items-center py-10">
          <Text className="text-5xl mb-3">🌸</Text>
          <Text className="text-center text-base text-stone-600">{t('home.noData')}</Text>
        </Card>
      )}

      <Button
        title={todayLog ? t('home.editToday') : t('home.logToday')}
        emoji="✍️"
        onPress={() => router.push('/log')}
        className="mt-4 py-5"
      />

      <Card className="mt-4">
        <SectionTitle>{t('home.todayCard')}</SectionTitle>
        {todayLog && (todayLog.isPeriod || todayLog.mood || todayLog.cramps > 0 || todayLog.water > 0 || todayLog.vrat || todayLog.notes.trim()) ? (
          <LogSummary log={todayLog} />
        ) : (
          <Text className="text-sm text-stone-500">{t('home.notLogged')}</Text>
        )}
        <View className="mt-3 flex-row items-center justify-between border-t border-rose-100 pt-3">
          <Text className="flex-1 pr-3 text-base font-semibold text-stone-800">🪔 {t('log.vrat')}</Text>
          <Switch
            value={!!todayLog?.vrat}
            onValueChange={toggleVrat}
            trackColor={{ false: '#e7e5e4', true: '#fda4af' }}
            thumbColor={todayLog?.vrat ? COLORS.rose500 : '#ffffff'}
            accessibilityLabel={t('log.vrat')}
          />
        </View>
      </Card>

      {tip && mode !== 'pregnancy' ? (
        <Card className="mt-4 bg-amber-50 border-amber-100">
          <Text className="text-sm font-bold text-amber-800 mb-1">🌿 {t('home.tipTitle')}</Text>
          <Text className="text-base leading-6 text-stone-700">{tip}</Text>
        </Card>
      ) : null}

      <Text className="mt-4 px-2 text-center text-xs text-stone-400">{t('home.estimate')}</Text>
    </Screen>
  );
}
