/**
 * Menu → "Track your period"
 * Cycle history list, a 3-month prediction calendar and an average-length calculator.
 * All numbers come from the same CycleContext the Home screen uses.
 */
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CalendarGrid } from '../../components/CalendarGrid';
import { Card, ScreenHeader, SectionTitle } from '../../components/Card';
import { Badge } from '../../components/Chip';
import { Screen } from '../../components/Screen';
import { useCycle, useMode } from '../../context';
import { useDateFormat } from '../../localization/format';
import { buildMarks } from '../../utils/cycle';
import { monthEnd, monthStart, parseISO, shiftMonth } from '../../utils/dates';

function Tile({ label, value, bg, ink }: { label: string; value: string; bg: string; ink: string }) {
  return (
    <View className="w-1/2 p-1">
      <View className="rounded-2xl p-3" style={{ backgroundColor: bg }}>
        <Text className="text-xl font-extrabold" style={{ color: ink }}>
          {value}
        </Text>
        <Text className="mt-0.5 text-xs text-stone-600">{label}</Text>
      </View>
    </View>
  );
}

export function PeriodTrackerScreen() {
  const { t } = useTranslation();
  const { t: tm } = useTranslation('menu');
  const { theme } = useMode();
  const { short, monthName } = useDateFormat();
  const { today, cycles, periods, stats, prediction } = useCycle();

  // This month and the next two.
  const months = useMemo(() => {
    const d = parseISO(today);
    return [0, 1, 2].map((i) => shiftMonth(d.getFullYear(), d.getMonth(), i));
  }, [today]);

  const marks = useMemo(
    () => buildMarks(periods, stats, { from: monthStart(months[0].year, months[0].month), to: monthEnd(months[2].year, months[2].month) }, today),
    [periods, stats, months, today],
  );

  const history = useMemo(() => [...cycles].reverse().slice(0, 12), [cycles]);
  const sum = stats.lengths.reduce((a, b) => a + b, 0);
  const days = (n: number) => t('common.days', { count: n });

  return (
    <Screen menu back padBottom>
      <ScreenHeader title={tm('modes.period.title')} subtitle={tm('modes.period.desc')} />

      {/* Cycle history */}
      <Card>
        <SectionTitle>📖 {tm('period.historyTitle')}</SectionTitle>
        {history.length === 0 ? (
          <Text className="text-sm text-stone-500">{tm('period.historyEmpty')}</Text>
        ) : (
          history.map((c, i) => (
            <View
              key={c.start}
              className={`flex-row items-center justify-between py-3 ${i > 0 ? 'border-t' : ''}`}
              style={{ borderColor: theme.border }}
              accessible
            >
              <View className="flex-1 pr-3">
                <Text className="text-base font-semibold text-stone-800">{tm('period.startedOn', { date: short(c.start) })}</Text>
                <Text className="mt-0.5 text-sm text-stone-500">{tm('period.periodLasted', { count: c.periodLength })}</Text>
              </View>
              {c.cycleLength !== null ? (
                <Badge label={tm('period.cycleLasted', { count: c.cycleLength })} tone="rose" />
              ) : (
                <Badge label={tm('period.current')} tone="violet" />
              )}
            </View>
          ))
        )}
      </Card>

      {/* 3-month forecast */}
      <Card className="mt-4">
        <SectionTitle>🔮 {tm('period.forecastTitle')}</SectionTitle>
        <Text className="mb-3 text-sm leading-5 text-stone-500">{tm('period.forecastHint')}</Text>
        {months.map((m) => (
          <View key={`${m.year}-${m.month}`} className="mb-4">
            <Text className="mb-1 text-base font-bold text-stone-800">
              {monthName(m.month)} {m.year}
            </Text>
            <CalendarGrid year={m.year} month={m.month} today={today} marks={marks} />
          </View>
        ))}
        <View className="flex-row flex-wrap" style={{ gap: 12 }}>
          <View className="flex-row items-center">
            <View className="mr-1.5 h-3 w-3 rounded-full bg-rose-500" />
            <Text className="text-xs text-stone-500">{t('home.legendPeriod')}</Text>
          </View>
          <View className="flex-row items-center">
            <View className="mr-1.5 h-3 w-3 rounded-full bg-violet-400" />
            <Text className="text-xs text-stone-500">{t('home.legendFertile')}</Text>
          </View>
        </View>
      </Card>

      {/* Average length calculator */}
      <Card className="mt-4">
        <SectionTitle>🧮 {tm('period.calcTitle')}</SectionTitle>
        <View className="-m-1 flex-row flex-wrap">
          <Tile label={t('insights.avgCycle')} value={days(stats.cycleLength)} bg={theme.soft} ink={theme.ink} />
          <Tile label={t('insights.avgPeriod')} value={days(stats.periodLength)} bg={theme.soft} ink={theme.ink} />
          <Tile
            label={t('insights.range')}
            value={stats.shortest !== null && stats.longest !== null ? `${stats.shortest}–${stats.longest}` : '—'}
            bg={theme.border}
            ink={theme.ink}
          />
          <Tile label={t('insights.cyclesTracked')} value={String(periods.length)} bg={theme.border} ink={theme.ink} />
        </View>

        {stats.usingDefaults ? (
          <Text className="mt-3 text-sm leading-5 text-stone-500">{tm('period.calcDefaults')}</Text>
        ) : (
          <View className="mt-3">
            <Text className="text-sm text-stone-600">{tm('period.calcBasedOn', { count: stats.lengths.length })}</Text>
            <Text className="mt-1 text-base font-semibold text-stone-800">
              {tm('period.calcFormula', { sum, count: stats.lengths.length, avg: stats.cycleLength })}
            </Text>
          </View>
        )}
        {prediction ? (
          <Text className="mt-3 text-sm font-semibold" style={{ color: theme.accent }}>
            {tm('period.calcNext', { date: short(prediction.nextStart) })}
          </Text>
        ) : null}
      </Card>

      <Text className="mt-4 px-2 text-center text-xs text-stone-400">{tm('common.estimate')}</Text>
    </Screen>
  );
}
