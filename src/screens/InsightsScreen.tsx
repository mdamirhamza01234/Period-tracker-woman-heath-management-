import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card, ScreenHeader, SectionTitle } from '../components/Card';
import { Badge, Chip } from '../components/Chip';
import { Screen } from '../components/Screen';
import { REMEDY_EMOJI, REMEDY_IDS, type RemedyId } from '../constants/options';
import { useCycle } from '../context';
import type { Phase } from '../types';

interface Remedy {
  title: string;
  items: { name: string; how: string }[];
  caution: string;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="w-1/2 p-1">
      <View className="rounded-2xl bg-rose-50 p-3">
        <Text className="text-xl font-extrabold text-rose-600">{value}</Text>
        <Text className="mt-0.5 text-xs text-stone-500">{label}</Text>
      </View>
    </View>
  );
}

export function InsightsScreen() {
  const { t } = useTranslation();
  const { stats, periods, prediction } = useCycle();
  const [remedyId, setRemedyId] = useState<RemedyId>('cramps');
  const [openItem, setOpenItem] = useState<number | null>(0);

  const remedy = t(`insights.remedies.${remedyId}`, { returnObjects: true }) as unknown as Remedy;
  const phase: Phase | null = prediction?.phase ?? null;
  const phaseTips = phase ? (t(`insights.phaseTips.${phase}`, { returnObjects: true }) as unknown as string[]) : [];

  const alerts: string[] = [];
  if (stats.regularity === 'irregular') alerts.push(t('insights.alertIrregular'));
  if (!stats.usingDefaults && stats.cycleLength < 21) alerts.push(t('insights.alertShort'));
  if (!stats.usingDefaults && stats.cycleLength > 35) alerts.push(t('insights.alertLong'));
  if (prediction && prediction.daysLate > 7) alerts.push(t('insights.alertLate'));

  const days = (n: number) => t('common.days', { count: n });
  const regularityLabel = t(`insights.${stats.regularity}`);

  return (
    <Screen menu>
      <ScreenHeader title={t('insights.title')} />

      <Card>
        <SectionTitle>📊 {t('insights.summary')}</SectionTitle>
        <View className="-m-1 flex-row flex-wrap">
          <Stat label={t('insights.avgCycle')} value={days(stats.cycleLength)} />
          <Stat label={t('insights.avgPeriod')} value={days(stats.periodLength)} />
          <Stat
            label={t('insights.range')}
            value={stats.shortest !== null && stats.longest !== null ? `${stats.shortest}–${stats.longest}` : '—'}
          />
          <Stat label={t('insights.cyclesTracked')} value={String(periods.length)} />
        </View>
        <View className="mt-3 flex-row items-center">
          <Text className="mr-2 text-sm font-semibold text-stone-600">{t('insights.regularity')}:</Text>
          <Badge
            label={regularityLabel}
            tone={stats.regularity === 'regular' ? 'green' : stats.regularity === 'irregular' ? 'amber' : 'stone'}
          />
        </View>
        {stats.usingDefaults ? <Text className="mt-3 text-xs leading-4 text-stone-500">{t('insights.usingDefaults')}</Text> : null}
      </Card>

      {alerts.length > 0 ? (
        <Card className="mt-4 border-amber-200 bg-amber-50">
          <SectionTitle className="text-amber-900">⚠️ {t('insights.alertsTitle')}</SectionTitle>
          {alerts.map((a, i) => (
            <Text key={i} className={`text-sm leading-5 text-amber-900 ${i > 0 ? 'mt-2' : ''}`}>
              {a}
            </Text>
          ))}
        </Card>
      ) : null}

      {phase && phaseTips.length > 0 ? (
        <Card className="mt-4">
          <SectionTitle>🌿 {t('insights.phaseTitle', { phase: t(`phase.${phase}`) })}</SectionTitle>
          {phaseTips.map((tip, i) => (
            <View key={i} className="mb-2 flex-row">
              <Text className="mr-2 text-rose-400">•</Text>
              <Text className="flex-1 text-base leading-6 text-stone-700">{tip}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      <View className="mt-6 mb-3 px-1">
        <Text className="text-xl font-bold text-stone-800">🫖 {t('insights.remediesTitle')}</Text>
        <Text className="mt-1 text-sm leading-5 text-stone-500">{t('insights.remediesIntro')}</Text>
      </View>

      <View className="mb-3 flex-row flex-wrap" style={{ gap: 8 }}>
        {REMEDY_IDS.map((id) => (
          <Chip
            key={id}
            emoji={REMEDY_EMOJI[id]}
            label={t(`insights.remedies.${id}.title`)}
            selected={id === remedyId}
            onPress={() => {
              setRemedyId(id);
              setOpenItem(0);
            }}
          />
        ))}
      </View>

      <Card>
        {remedy.items.map((item, i) => {
          const open = openItem === i;
          return (
            <Pressable
              key={`${remedyId}-${i}`}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpenItem(open ? null : i)}
              className={`py-3 active:opacity-70 ${i > 0 ? 'border-t border-rose-100' : ''}`}
            >
              <View className="flex-row items-center justify-between">
                <Text className="flex-1 pr-2 text-base font-bold text-stone-800">{item.name}</Text>
                <Text className="text-lg text-rose-400">{open ? '−' : '+'}</Text>
              </View>
              {open ? <Text className="mt-2 text-base leading-6 text-stone-600">{item.how}</Text> : null}
            </Pressable>
          );
        })}
        <View className="mt-3 rounded-2xl bg-amber-50 p-3">
          <Text className="text-sm leading-5 text-amber-900">ℹ️ {remedy.caution}</Text>
        </View>
      </Card>

      <Text className="mt-5 px-2 text-center text-xs leading-4 text-stone-400">{t('insights.disclaimer')}</Text>
    </Screen>
  );
}
