/**
 * Pregnancy guide: Trimester tabs → monthly accordions → week tabs → week card.
 * Content comes from pregnancyData.ts (weeks 1–40, English + Hindi).
 */
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { Screen } from '../../components/Screen';
import { useCycle, useExtras, useMode } from '../../context';
import { pregnancyProgress } from '../../utils/lifeStage';
import { GUIDE_TEXT } from './guideText';
import {
  PREGNANCY_TRIMESTERS,
  getMonth,
  getWeek,
  monthsOfTrimester,
  pick,
  weeksOfMonth,
  type Lang,
} from './pregnancyData';
import { WeekCard } from './WeekCard';

export function PregnancyGuideScreen() {
  const { i18n } = useTranslation();
  const { theme } = useMode();
  const { today } = useCycle();
  const { extras } = useExtras();

  // The week the user is in right now (null until a due date is set).
  const currentWeek = extras.dueDate ? pregnancyProgress(extras.dueDate, today).currentWeek : null;

  const [lang, setLang] = useState<Lang>(i18n.language === 'hi' ? 'hi' : 'en');
  const [weekNumber, setWeekNumber] = useState<number>(currentWeek ?? 1);
  const [trimester, setTrimester] = useState<1 | 2 | 3>(getWeek(currentWeek ?? 1).trimester);
  const [openMonth, setOpenMonth] = useState<number | null>(getWeek(currentWeek ?? 1).month);
  const L = GUIDE_TEXT[lang];

  const months = useMemo(() => monthsOfTrimester(trimester), [trimester]);
  const week = getWeek(weekNumber);

  const goToWeek = (n: number) => {
    const w = getWeek(n);
    setWeekNumber(w.weekNumber);
    setTrimester(w.trimester);
    setOpenMonth(w.month);
  };

  const chooseTrimester = (t: 1 | 2 | 3) => {
    setTrimester(t);
    const first = monthsOfTrimester(t)[0];
    // keep the selected week if it already belongs here, otherwise jump to the trimester's first week
    if (getWeek(weekNumber).trimester !== t) {
      setWeekNumber(first.fromWeek);
      setOpenMonth(first.month);
    } else {
      setOpenMonth(getWeek(weekNumber).month);
    }
  };

  const toggleMonth = (m: number) => {
    if (openMonth === m) {
      setOpenMonth(null);
      return;
    }
    setOpenMonth(m);
    const { fromWeek, toWeek } = getMonth(m);
    if (weekNumber < fromWeek || weekNumber > toWeek) setWeekNumber(fromWeek);
  };

  return (
    <Screen menu back padBottom>
      <View className="mb-4 px-1">
        <Text accessibilityRole="header" className="text-2xl font-bold text-stone-800">
          {L.title}
        </Text>
        <Text className="mt-1 text-base text-stone-500">{L.subtitle}</Text>
      </View>

      {/* Language toggle */}
      <View className="mb-4 flex-row items-center" style={{ gap: 8 }}>
        <Text className="mr-1 text-sm font-semibold text-stone-600">{L.language}:</Text>
        <Chip label="English" selected={lang === 'en'} onPress={() => setLang('en')} />
        <Chip label="हिन्दी" selected={lang === 'hi'} onPress={() => setLang('hi')} />
      </View>

      {/* Trimester tabs */}
      <View
        accessibilityRole="tablist"
        className="mb-4 flex-row rounded-2xl bg-white p-1"
        style={{ borderWidth: 1, borderColor: theme.border }}
      >
        {PREGNANCY_TRIMESTERS.map((t) => {
          const active = t.trimester === trimester;
          return (
            <Pressable
              key={t.trimester}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${pick(t.name, lang)}, ${L.weeks(t.fromWeek, t.toWeek)}`}
              onPress={() => chooseTrimester(t.trimester)}
              className="min-h-[52px] flex-1 items-center justify-center rounded-xl px-1 py-2"
              style={{ backgroundColor: active ? theme.accent : 'transparent' }}
            >
              <Text className="text-center text-sm font-bold" style={{ color: active ? '#ffffff' : theme.ink }} numberOfLines={1}>
                {pick(t.name, lang)}
              </Text>
              <Text className="text-center text-[11px]" style={{ color: active ? '#ffffff' : '#78716c' }}>
                {L.weeks(t.fromWeek, t.toWeek)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Card className="mb-4">
        <Text className="text-base leading-6 text-stone-700">{pick(PREGNANCY_TRIMESTERS[trimester - 1].summary, lang)}</Text>
      </Card>

      {currentWeek !== null && currentWeek !== weekNumber ? (
        <Button title={`📍 ${L.openCurrent} (${L.week(currentWeek)})`} variant="secondary" className="mb-4" onPress={() => goToWeek(currentWeek)} />
      ) : null}

      {/* Monthly accordions */}
      {months.map((m) => {
        const open = openMonth === m.month;
        const hasCurrent = currentWeek !== null && currentWeek >= m.fromWeek && currentWeek <= m.toWeek;
        return (
          <View key={m.month} className="mb-3 overflow-hidden rounded-3xl bg-white" style={{ borderWidth: 2, borderColor: open ? theme.accent : theme.border }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              accessibilityLabel={`${L.month(m.month)}, ${L.weeks(m.fromWeek, m.toWeek)}`}
              onPress={() => toggleMonth(m.month)}
              className="min-h-[64px] flex-row items-center justify-between px-5 py-3 active:opacity-80"
              style={{ backgroundColor: open ? theme.soft : '#ffffff' }}
            >
              <View className="flex-1 pr-3">
                <Text className="text-lg font-bold text-stone-800">
                  {L.month(m.month)} <Text className="text-base font-semibold text-stone-500">({L.weeks(m.fromWeek, m.toWeek)})</Text>
                </Text>
                {hasCurrent ? (
                  <Text className="text-xs font-bold" style={{ color: theme.accent }}>
                    📍 {L.currentWeek}
                  </Text>
                ) : null}
              </View>
              <Text className="text-xl" style={{ color: theme.accent }}>
                {open ? '▲' : '▼'}
              </Text>
            </Pressable>

            {open ? (
              <View className="px-4 pb-4 pt-3">
                {/* Week tabs */}
                <Text className="mb-2 text-xs font-semibold text-stone-500">{L.pickWeek}</Text>
                <View accessibilityRole="tablist" className="mb-4 flex-row flex-wrap" style={{ gap: 8 }}>
                  {weeksOfMonth(m.month).map((w) => {
                    const active = w.weekNumber === weekNumber;
                    const isCurrent = w.weekNumber === currentWeek;
                    return (
                      <Pressable
                        key={w.weekNumber}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={`${L.week(w.weekNumber)}${isCurrent ? `, ${L.currentWeek}` : ''}`}
                        onPress={() => setWeekNumber(w.weekNumber)}
                        className="h-14 min-w-[64px] items-center justify-center rounded-2xl px-3 active:opacity-80"
                        style={{
                          backgroundColor: active ? theme.accent : theme.border,
                          borderWidth: isCurrent ? 2 : 0,
                          borderColor: theme.accent,
                        }}
                      >
                        <Text style={{ fontSize: 16 }}>{w.babySizeAlternative.emoji}</Text>
                        <Text className="text-sm font-bold" style={{ color: active ? '#ffffff' : theme.ink }}>
                          {w.weekNumber}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <WeekCard week={week} lang={lang} theme={theme} isCurrent={week.weekNumber === currentWeek} />
              </View>
            ) : null}
          </View>
        );
      })}

      <Text className="mt-2 px-2 text-center text-xs leading-4 text-stone-400">{L.disclaimer}</Text>
    </Screen>
  );
}
