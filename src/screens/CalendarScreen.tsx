import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { CalendarGrid, LegendDot } from '../components/CalendarGrid';
import { Card, ScreenHeader } from '../components/Card';
import { Badge } from '../components/Chip';
import { LogSummary } from '../components/LogSummary';
import { MonthHeader } from '../components/MonthHeader';
import { Screen } from '../components/Screen';
import { useCycle } from '../context';
import { useDateFormat } from '../localization/format';
import type { MarkKind } from '../types';
import { buildMarks } from '../utils/cycle';
import { monthEnd, monthStart, parseISO, shiftMonth } from '../utils/dates';
import { isLogEmpty } from '../utils/logs';

const KIND_LABEL: Record<MarkKind, string> = {
  period: 'calendar.kindPeriod',
  predictedPeriod: 'calendar.kindPredicted',
  fertile: 'calendar.kindFertile',
  ovulation: 'calendar.kindOvulation',
};

const KIND_TONE: Record<MarkKind, 'rose' | 'violet'> = {
  period: 'rose',
  predictedPeriod: 'rose',
  fertile: 'violet',
  ovulation: 'violet',
};

export function CalendarScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { long } = useDateFormat();
  const { today, periods, stats, logsByDate } = useCycle();

  const now = parseISO(today);
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState<string>(today);

  const marks = useMemo(
    () => buildMarks(periods, stats, { from: monthStart(view.year, view.month), to: monthEnd(view.year, view.month) }, today),
    [periods, stats, view.year, view.month, today],
  );

  const selectedKind = marks.get(selected) ?? null;
  // Marks only cover the visible month; compute the kind for a selection from another month on demand.
  const kind: MarkKind | null = useMemo(() => {
    if (selectedKind) return selectedKind;
    const d = parseISO(selected);
    if (d.getFullYear() === view.year && d.getMonth() === view.month) return null;
    return buildMarks(periods, stats, { from: selected, to: selected }, today).get(selected) ?? null;
  }, [selectedKind, selected, view.year, view.month, periods, stats, today]);

  const log = logsByDate.get(selected);
  const future = selected > today;
  const isCurrentMonth = view.year === now.getFullYear() && view.month === now.getMonth();

  return (
    <Screen menu>
      <ScreenHeader title={t('calendar.title')} />
      <Card className="p-3">
        <MonthHeader
          year={view.year}
          month={view.month}
          onPrev={() => setView((v) => shiftMonth(v.year, v.month, -1))}
          onNext={() => setView((v) => shiftMonth(v.year, v.month, 1))}
        />
        <CalendarGrid
          year={view.year}
          month={view.month}
          today={today}
          marks={marks}
          logs={logsByDate}
          selected={selected}
          onSelect={setSelected}
        />
        {!isCurrentMonth ? (
          <Button
            title={t('calendar.goToday')}
            variant="ghost"
            className="mt-1 py-2"
            onPress={() => {
              setView({ year: now.getFullYear(), month: now.getMonth() });
              setSelected(today);
            }}
          />
        ) : null}
      </Card>

      <View className="mt-4 flex-row flex-wrap px-1">
        <LegendDot colorClass="bg-rose-500" label={t('calendar.legendPeriod')} />
        <LegendDot colorClass="bg-rose-100 border border-rose-300" label={t('calendar.legendPredicted')} />
        <LegendDot colorClass="bg-violet-100 border border-violet-300" label={t('calendar.legendFertile')} />
        <LegendDot colorClass="bg-violet-400" label={t('calendar.legendOvulation')} />
        <LegendDot colorClass="bg-amber-500" label={t('calendar.legendVrat')} />
        <LegendDot colorClass="bg-stone-500" label={t('calendar.legendLogged')} />
      </View>

      <Card className="mt-2">
        <Text className="text-lg font-bold text-stone-800">{long(selected)}</Text>
        <View className="mt-2 mb-3">
          <Badge label={kind ? t(KIND_LABEL[kind]) : t('calendar.kindNone')} tone={kind ? KIND_TONE[kind] : 'stone'} />
        </View>
        {log && !isLogEmpty(log) ? <LogSummary log={log} /> : <Text className="text-sm text-stone-500">{t('calendar.nothing')}</Text>}
        {future ? (
          <Text className="mt-3 text-sm text-stone-500">{t('calendar.future')}</Text>
        ) : (
          <Button
            title={log && !isLogEmpty(log) ? t('calendar.editLog') : t('calendar.addLog')}
            variant="secondary"
            className="mt-4"
            onPress={() => router.push({ pathname: '/log', params: { date: selected } })}
          />
        )}
      </Card>
    </Screen>
  );
}
