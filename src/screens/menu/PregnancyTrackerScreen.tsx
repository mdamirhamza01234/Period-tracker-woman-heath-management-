/**
 * Menu → "Track pregnancy"
 * Due-date countdown, week-by-week baby size and a trimester timeline.
 * The due date lives in ExtrasContext; until it is set the screen shows a small setup card.
 */
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FIRST_SIZE_WEEK, LAST_SIZE_WEEK, babySizeForWeek } from '../../constants/babySizes';
import { Button } from '../../components/Button';
import { Card, ScreenHeader, SectionTitle } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { DatePicker } from '../../components/DatePicker';
import { Screen } from '../../components/Screen';
import { useCycle, useExtras, useMode } from '../../context';
import { useDateFormat } from '../../localization/format';
import { Alert } from '../../utils/dialog';
import { addDays } from '../../utils/dates';
import { TRIMESTERS, dueDateFromLmp, pregnancyProgress } from '../../utils/lifeStage';

type SetupTab = 'lmp' | 'due';

export function PregnancyTrackerScreen() {
  const { t } = useTranslation();
  const { t: tm, i18n } = useTranslation('menu');
  const { theme } = useMode();
  const router = useRouter();
  const { short, long } = useDateFormat();
  const { today, periods } = useCycle();
  const { extras, setDueDate } = useExtras();

  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<SetupTab>('lmp');
  const [draft, setDraft] = useState<string | null>(null);
  const [viewWeek, setViewWeek] = useState<number | null>(null);

  const dueDate = extras.dueDate;
  const lastPeriodStart = periods.length ? periods[periods.length - 1].start : null;

  // ---------------------------------------------------------------- setup / change due date
  if (!dueDate || editing) {
    const save = (due: string) => {
      setDueDate(due);
      setEditing(false);
      setDraft(null);
      setViewWeek(null);
    };
    const pickedDue = draft ? (tab === 'lmp' ? dueDateFromLmp(draft) : draft) : null;
    return (
      <Screen menu back padBottom>
        <ScreenHeader title={tm('pregnancy.setupTitle')} subtitle={tm('pregnancy.setupBody')} />
        <Card>
          <View className="mb-4 flex-row" style={{ gap: 8 }}>
            <Chip label={tm('pregnancy.tabLmp')} selected={tab === 'lmp'} onPress={() => { setTab('lmp'); setDraft(null); }} />
            <Chip label={tm('pregnancy.tabDue')} selected={tab === 'due'} onPress={() => { setTab('due'); setDraft(null); }} />
          </View>
          <Text className="mb-2 text-base font-semibold text-stone-800">{tab === 'lmp' ? tm('pregnancy.pickLmp') : tm('pregnancy.pickDue')}</Text>
          <DatePicker
            key={tab}
            value={draft}
            today={today}
            min={tab === 'lmp' ? addDays(today, -294) : addDays(today, -14)}
            max={tab === 'lmp' ? today : addDays(today, 300)}
            onChange={setDraft}
          />
          {pickedDue ? (
            <Text className="mt-3 text-center text-base font-bold" style={{ color: theme.accent }}>
              {tm('pregnancy.dueOn', { date: long(pickedDue) })}
            </Text>
          ) : null}
          <Button title={tm('common.save')} className="mt-4" disabled={!pickedDue} onPress={() => pickedDue && save(pickedDue)} />
          {tab === 'lmp' && lastPeriodStart ? (
            <Button
              title={tm('pregnancy.useLast', { date: short(lastPeriodStart) })}
              variant="secondary"
              className="mt-2"
              onPress={() => save(dueDateFromLmp(lastPeriodStart))}
            />
          ) : null}
          {editing ? <Button title={tm('common.cancel')} variant="ghost" className="mt-2" onPress={() => { setEditing(false); setDraft(null); }} /> : null}
        </Card>
      </Screen>
    );
  }

  // ---------------------------------------------------------------- tracking view
  const p = pregnancyProgress(dueDate, today);
  const week = viewWeek ?? p.currentWeek;
  const size = babySizeForWeek(week);
  const sizeName = i18n.language === 'hi' ? size.hi : size.en;

  const stop = () =>
    Alert.alert(tm('pregnancy.stop'), tm('pregnancy.disclaimer'), [
      { text: tm('common.cancel'), style: 'cancel' },
      { text: tm('pregnancy.stop'), style: 'destructive', onPress: () => setDueDate(null) },
    ]);

  return (
    <Screen menu back padBottom>
      <ScreenHeader title={tm('modes.pregnancy.title')} subtitle={tm('modes.pregnancy.desc')} />

      {/* Countdown */}
      <Card>
        <SectionTitle>⏳ {tm('pregnancy.dueCountdownTitle')}</SectionTitle>
        <View className="items-center rounded-2xl py-6" style={{ backgroundColor: theme.soft }}>
          {p.daysLeft > 0 ? (
            <>
              <Text className="text-6xl font-extrabold" style={{ color: theme.accent }} accessibilityLabel={`${p.daysLeft} ${tm('pregnancy.daysToGo')}`}>
                {p.daysLeft}
              </Text>
              <Text className="mt-1 text-base font-semibold text-stone-700">{tm('pregnancy.daysToGo')}</Text>
            </>
          ) : (
            <Text className="px-4 text-center text-xl font-bold" style={{ color: theme.ink }}>
              {p.daysLeft === 0 ? tm('pregnancy.dueToday') : tm('pregnancy.overdue', { count: -p.daysLeft })}
            </Text>
          )}
          <Text className="mt-2 text-sm text-stone-600">{tm('pregnancy.dueOn', { date: long(dueDate) })}</Text>
          <Text className="mt-1 text-sm font-semibold text-stone-700">{tm('pregnancy.progress', { weeks: p.weeks, days: p.extraDays })}</Text>
        </View>
        <View className="mt-4 h-3 overflow-hidden rounded-full bg-stone-200" accessible accessibilityLabel={`${p.percent}%`}>
          <View style={{ width: `${p.percent}%`, height: '100%', backgroundColor: theme.accent }} />
        </View>
      </Card>

      {/* Week-by-week baby size */}
      <Card className="mt-4">
        <SectionTitle>🍎 {tm('pregnancy.sizeTitle')}</SectionTitle>
        <View className="items-center rounded-2xl py-5" style={{ backgroundColor: theme.border }}>
          <Text style={{ fontSize: 76 }} accessibilityElementsHidden importantForAccessibility="no">
            {size.emoji}
          </Text>
          <Text className="mt-2 px-4 text-center text-lg font-bold" style={{ color: theme.ink }}>
            {tm(week < 4 ? 'pregnancy.sizeIntroEarly' : 'pregnancy.sizeIntro', { week, name: sizeName })}
          </Text>
        </View>
        <View className="mt-3 flex-row items-center justify-between">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tm('pregnancy.prevWeek')}
            disabled={week <= FIRST_SIZE_WEEK}
            onPress={() => setViewWeek(week - 1)}
            className={`h-12 w-12 items-center justify-center rounded-full ${week <= FIRST_SIZE_WEEK ? 'opacity-30' : ''}`}
            style={{ backgroundColor: theme.soft }}
          >
            <Text className="text-2xl font-bold" style={{ color: theme.ink }}>‹</Text>
          </Pressable>
          {week !== p.currentWeek ? (
            <Button title={tm('pregnancy.thisWeek')} variant="ghost" onPress={() => setViewWeek(null)} className="py-2" />
          ) : (
            <Text className="text-sm font-semibold text-stone-600">{t('common.today')}</Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tm('pregnancy.nextWeek')}
            disabled={week >= LAST_SIZE_WEEK}
            onPress={() => setViewWeek(week + 1)}
            className={`h-12 w-12 items-center justify-center rounded-full ${week >= LAST_SIZE_WEEK ? 'opacity-30' : ''}`}
            style={{ backgroundColor: theme.soft }}
          >
            <Text className="text-2xl font-bold" style={{ color: theme.ink }}>›</Text>
          </Pressable>
        </View>
        <Text className="mt-3 text-xs text-stone-500">{tm('pregnancy.sizeNote')}</Text>
      </Card>

      {/* Trimester timeline */}
      <Card className="mt-4">
        <SectionTitle>🗓️ {tm('pregnancy.trimesterTitle')}</SectionTitle>
        <View className="mb-4 flex-row" style={{ gap: 4 }}>
          {TRIMESTERS.map((tri) => {
            const length = tri.to - tri.from + 1;
            const done = Math.min(length, Math.max(0, p.weeks + p.extraDays / 7 - (tri.from - 1)));
            return (
              <View key={tri.id} style={{ flex: length }} className="h-3 overflow-hidden rounded-full bg-stone-200">
                <View style={{ width: `${(done / length) * 100}%`, height: '100%', backgroundColor: theme.accent }} />
              </View>
            );
          })}
        </View>
        {TRIMESTERS.map((tri) => {
          const here = tri.id === p.trimester;
          return (
            <View
              key={tri.id}
              className="mb-2 rounded-2xl p-4"
              style={{ backgroundColor: here ? theme.soft : '#fafaf9', borderWidth: here ? 2 : 0, borderColor: theme.accent }}
              accessible
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-base font-bold text-stone-800">{tm(`pregnancy.t${tri.id}.name`)}</Text>
                <Text className="text-xs font-semibold text-stone-500">{tm(`pregnancy.t${tri.id}.weeks`)}</Text>
              </View>
              {here ? <Text className="mt-0.5 text-xs font-bold" style={{ color: theme.accent }}>📍 {tm('pregnancy.youAreHere')}</Text> : null}
              <Text className="mt-1 text-sm leading-5 text-stone-600">{tm(`pregnancy.t${tri.id}.note`)}</Text>
            </View>
          );
        })}
      </Card>

      <Button title={`📖 ${tm('pregnancy.guideButton')}`} className="mt-4" onPress={() => router.push('/pregnancy-guide')} />
      <Button title={tm('pregnancy.change')} variant="secondary" className="mt-2" onPress={() => setEditing(true)} />
      <Button title={tm('pregnancy.stop')} variant="ghost" className="mt-1" onPress={stop} />
      <Text className="mt-3 px-2 text-center text-xs leading-4 text-stone-400">{tm('pregnancy.disclaimer')}</Text>
    </Screen>
  );
}
