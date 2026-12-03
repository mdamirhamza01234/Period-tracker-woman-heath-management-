/**
 * Menu → "Track ovulation"
 * Countdown to the predicted ovulation day, today/tomorrow fertility meters and a log
 * for physical ovulation (LH) test strips.
 */
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card, ScreenHeader, SectionTitle } from '../../components/Card';
import { LevelMeter } from '../../components/Charts';
import { EmojiOption } from '../../components/EmojiOption';
import { Screen } from '../../components/Screen';
import { useCycle, useExtras, useMode } from '../../context';
import { useDateFormat } from '../../localization/format';
import { addDays, diffDays } from '../../utils/dates';
import { fertilityOn, upcomingOvulation, type FertilityLevel, type StripResult } from '../../utils/lifeStage';

export const LEVEL_VALUE: Record<FertilityLevel, 1 | 2 | 3> = { low: 1, high: 2, peak: 3 };
const STRIP_EMOJI: Record<StripResult, string> = { negative: '⚪', faint: '🟡', positive: '🟢' };
const STRIP_IDS: StripResult[] = ['negative', 'faint', 'positive'];

export function OvulationTrackerScreen() {
  const { t: tm } = useTranslation('menu');
  const { theme } = useMode();
  const { short } = useDateFormat();
  const { today, prediction } = useCycle();
  const { extras, addStripTest, removeStripTest } = useExtras();

  const ovulation = prediction ? upcomingOvulation(prediction.ovulation, prediction.cycleLength, today) : null;
  const daysTo = ovulation ? diffDays(ovulation, today) : null;
  const todayTest = extras.stripTests.find((s) => s.date === today);
  const history = [...extras.stripTests].reverse().slice(0, 10);

  return (
    <Screen menu back padBottom>
      <ScreenHeader title={tm('modes.ovulation.title')} subtitle={tm('modes.ovulation.desc')} />

      {/* Countdown */}
      <Card>
        <SectionTitle>⏳ {tm('ovulation.countdownTitle')}</SectionTitle>
        {prediction && ovulation && daysTo !== null ? (
          <View className="items-center rounded-2xl py-6" style={{ backgroundColor: theme.soft }}>
            {daysTo > 0 ? (
              <>
                <Text className="text-6xl font-extrabold" style={{ color: theme.accent }} accessibilityLabel={`${daysTo} ${tm('ovulation.daysToGo')}`}>
                  {daysTo}
                </Text>
                <Text className="mt-1 text-base font-semibold text-stone-700">{tm('ovulation.daysToGo')}</Text>
              </>
            ) : (
              <>
                <Text className="text-5xl">🥚</Text>
                <Text className="mt-2 px-4 text-center text-lg font-bold" style={{ color: theme.ink }}>
                  {daysTo === 0 ? tm('ovulation.isToday') : tm('ovulation.wasYesterday')}
                </Text>
              </>
            )}
            <Text className="mt-2 text-sm text-stone-600">{tm('ovulation.expectedOn', { date: short(ovulation) })}</Text>
          </View>
        ) : (
          <Text className="text-sm leading-5 text-stone-500">{tm('ovulation.needData')}</Text>
        )}
      </Card>

      {/* Fertility meters */}
      {prediction ? (
        <Card className="mt-4">
          <SectionTitle>📈 {tm('ovulation.meterTitle')}</SectionTitle>
          {[
            { label: tm('ovulation.todayLabel'), date: today },
            { label: tm('ovulation.tomorrowLabel'), date: addDays(today, 1) },
          ].map(({ label, date }) => {
            const level = fertilityOn(date, prediction.ovulation, prediction.cycleLength);
            return <LevelMeter key={date} label={label} level={LEVEL_VALUE[level]} valueLabel={tm(`ovulation.levels.${level}`)} color={theme.accent} />;
          })}
          <Text className="text-xs leading-4 text-stone-500">{tm('ovulation.meterNote')}</Text>
        </Card>
      ) : null}

      {/* Test strip log */}
      <Card className="mt-4">
        <SectionTitle>🧪 {tm('ovulation.stripTitle')}</SectionTitle>
        <Text className="mb-3 text-sm text-stone-600">{tm('ovulation.stripHint')}</Text>
        <View className="flex-row" style={{ gap: 8 }}>
          {STRIP_IDS.map((id) => (
            <EmojiOption
              key={id}
              className="flex-1"
              emoji={STRIP_EMOJI[id]}
              label={tm(`ovulation.results.${id}`)}
              selected={todayTest?.result === id}
              onPress={() => addStripTest(today, id)}
            />
          ))}
        </View>
        {todayTest ? <Text className="mt-3 text-sm leading-5 text-stone-700">{tm(`ovulation.resultHelp.${todayTest.result}`)}</Text> : null}

        <View className="mt-4">
          {history.length === 0 ? (
            <Text className="text-sm text-stone-500">{tm('ovulation.stripEmpty')}</Text>
          ) : (
            history.map((s, i) => (
              <View key={s.date} className={`flex-row items-center justify-between py-2.5 ${i > 0 ? 'border-t' : ''}`} style={{ borderColor: theme.border }}>
                <Text className="flex-1 text-base text-stone-800">
                  {STRIP_EMOJI[s.result]} {tm(`ovulation.results.${s.result}`)}
                </Text>
                <Text className="mr-3 text-sm text-stone-500">{short(s.date)}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={tm('common.remove')} hitSlop={10} onPress={() => removeStripTest(s.date)}>
                  <Text className="text-lg text-stone-400">✕</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      </Card>

      <Text className="mt-4 px-2 text-center text-xs text-stone-400">{tm('common.estimate')}</Text>
    </Screen>
  );
}
