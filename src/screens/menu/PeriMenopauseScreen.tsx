/**
 * Menu → "Track peri-menopause"
 * Hot-flash log, charts that show how irregular things are (hot flashes per week and cycle
 * length over time) and nutrition cards written around Indian food.
 */
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { Card, ScreenHeader, SectionTitle } from '../../components/Card';
import { BarChart } from '../../components/Charts';
import { Chip } from '../../components/Chip';
import { EmojiOption } from '../../components/EmojiOption';
import { Screen } from '../../components/Screen';
import { useCycle, useExtras, useMode } from '../../context';
import { useDateFormat } from '../../localization/format';
import { cycleSpread, weeklyCounts, type HotFlash } from '../../utils/lifeStage';

const SLOTS: HotFlash['slot'][] = ['morning', 'afternoon', 'evening', 'night'];
const SEVERITIES: { value: HotFlash['severity']; emoji: string }[] = [
  { value: 1, emoji: '😅' },
  { value: 2, emoji: '🥵' },
  { value: 3, emoji: '🔥' },
];

function currentSlot(now = new Date()): HotFlash['slot'] {
  const h = now.getHours();
  return h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 21 ? 'evening' : 'night';
}

export function PeriMenopauseScreen() {
  const { t: tm } = useTranslation('menu');
  const { theme } = useMode();
  const { short } = useDateFormat();
  const { today, cycles } = useCycle();
  const { extras, addHotFlash, removeHotFlash } = useExtras();

  const [slot, setSlot] = useState<HotFlash['slot']>(() => currentSlot());
  const [severity, setSeverity] = useState<HotFlash['severity']>(1);

  const weekly = useMemo(() => weeklyCounts(extras.hotFlashes.map((h) => h.date), today, 8), [extras.hotFlashes, today]);
  const recent = useMemo(
    () => [...extras.hotFlashes].sort((a, b) => (a.date === b.date ? (a.id < b.id ? 1 : -1) : a.date < b.date ? 1 : -1)).slice(0, 6),
    [extras.hotFlashes],
  );

  const lengths = useMemo(
    () => cycles.map((c) => c.cycleLength).filter((n): n is number => n !== null).slice(-8),
    [cycles],
  );
  const spread = cycleSpread(lengths);
  const nutrition = tm('peri.nutrition', { returnObjects: true }) as unknown as { title: string; body: string }[];

  return (
    <Screen menu back padBottom>
      <ScreenHeader title={tm('modes.perimenopause.title')} subtitle={tm('modes.perimenopause.desc')} />

      {/* Hot flash log */}
      <Card>
        <SectionTitle>🔥 {tm('peri.hotTitle')}</SectionTitle>
        <Text className="mb-3 text-sm text-stone-600">{tm('peri.hotHint')}</Text>

        <Text className="mb-2 text-sm font-semibold text-stone-700">{tm('peri.whenLabel')}</Text>
        <View className="mb-4 flex-row flex-wrap" style={{ gap: 8 }}>
          {SLOTS.map((s) => (
            <Chip key={s} label={tm(`peri.slots.${s}`)} selected={slot === s} onPress={() => setSlot(s)} />
          ))}
        </View>

        <Text className="mb-2 text-sm font-semibold text-stone-700">{tm('peri.severityLabel')}</Text>
        <View className="flex-row" style={{ gap: 8 }}>
          {SEVERITIES.map((s) => (
            <EmojiOption
              key={s.value}
              className="flex-1"
              emoji={s.emoji}
              label={tm(`peri.severities.s${s.value}`)}
              selected={severity === s.value}
              onPress={() => setSeverity(s.value)}
            />
          ))}
        </View>

        <Button title={tm('peri.add')} emoji="➕" className="mt-4" onPress={() => addHotFlash({ date: today, slot, severity })} />

        <Text className="mb-1 mt-5 text-sm font-semibold text-stone-700">{tm('peri.recent')}</Text>
        {recent.length === 0 ? (
          <Text className="text-sm text-stone-500">{tm('peri.none')}</Text>
        ) : (
          recent.map((h, i) => (
            <View key={h.id} className={`flex-row items-center py-2.5 ${i > 0 ? 'border-t' : ''}`} style={{ borderColor: theme.border }}>
              <Text className="mr-2 text-xl">{SEVERITIES[h.severity - 1].emoji}</Text>
              <Text className="flex-1 text-base text-stone-800">
                {tm(`peri.slots.${h.slot}`)} · {tm(`peri.severities.s${h.severity}`)}
              </Text>
              <Text className="mr-3 text-sm text-stone-500">{short(h.date)}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={tm('common.remove')} hitSlop={10} onPress={() => removeHotFlash(h.id)}>
                <Text className="text-lg text-stone-400">✕</Text>
              </Pressable>
            </View>
          ))
        )}
      </Card>

      {/* Frequency charts */}
      <Card className="mt-4">
        <SectionTitle>📊 {tm('peri.chartTitle')}</SectionTitle>
        <BarChart values={weekly} color={theme.soft} lastColor={theme.accent} accessibilityLabel={tm('peri.chartTitle')} />
        <Text className="mt-2 text-xs text-stone-500">{tm('peri.chartHint')}</Text>
      </Card>

      <Card className="mt-4">
        <SectionTitle>〰️ {tm('peri.cycleChartTitle')}</SectionTitle>
        {spread && lengths.length >= 2 ? (
          <>
            <BarChart values={lengths} color={theme.soft} lastColor={theme.accent} accessibilityLabel={tm('peri.cycleChartTitle')} />
            <Text className="mt-2 text-xs text-stone-500">{tm('peri.cycleChartHint')}</Text>
            <Text className="mt-2 text-sm font-semibold text-stone-700">
              {tm('peri.spreadNote', { spread: spread.spread, min: spread.min, max: spread.max })}
            </Text>
          </>
        ) : (
          <Text className="text-sm leading-5 text-stone-500">{tm('peri.needCycles')}</Text>
        )}
      </Card>

      {/* Nutrition */}
      <View className="mb-3 mt-6 px-1">
        <Text className="text-xl font-bold text-stone-800">🍽️ {tm('peri.nutritionTitle')}</Text>
      </View>
      {nutrition.map((n, i) => (
        <Card key={i} className="mb-3">
          <Text className="mb-1 text-base font-bold text-stone-800">{n.title}</Text>
          <Text className="text-base leading-6 text-stone-600">{n.body}</Text>
        </Card>
      ))}

      <Card className="mt-1" >
        <Text className="text-sm leading-5 text-stone-600">🩺 {tm('peri.doctor')}</Text>
      </Card>
    </Screen>
  );
}
