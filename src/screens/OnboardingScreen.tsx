import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Alert } from '../utils/dialog';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { CalendarGrid } from '../components/CalendarGrid';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { LanguagePicker } from '../components/LanguagePicker';
import { MonthHeader } from '../components/MonthHeader';
import { NumberStepper } from '../components/NumberStepper';
import { Screen } from '../components/Screen';
import { useSettings } from '../context';
import { CYCLE_LENGTH_RANGE, PERIOD_LENGTH_RANGE } from '../db/repository';
import i18n, { isSupportedLanguage } from '../localization';
import { useDateFormat } from '../localization/format';
import type { DayMarks, LanguageCode } from '../types';
import { addDays, monthEnd, monthStart, parseISO, shiftMonth, todayISO } from '../utils/dates';

const STEPS = 3;

export function OnboardingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { settings, completeOnboarding } = useSettings();
  const { long } = useDateFormat();

  const today = todayISO();
  const earliest = addDays(today, -120);

  const [step, setStep] = useState(0);
  const [language, setLanguage] = useState<LanguageCode>(isSupportedLanguage(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'en');
  const [cycleLength, setCycleLength] = useState(settings.cycleLength);
  const [periodLength, setPeriodLength] = useState(settings.periodLength);
  const [lastStart, setLastStart] = useState<string | null>(null);
  const initial = parseISO(today);
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  const [saving, setSaving] = useState(false);

  const pickLanguage = (code: LanguageCode) => {
    setLanguage(code);
    void i18n.changeLanguage(code);
  };

  const pickDate = (date: string) => {
    setLastStart(date);
    const d = parseISO(date);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const marks = useMemo<DayMarks>(() => {
    const m: DayMarks = new Map();
    if (!lastStart) return m;
    for (let i = 0; i < periodLength; i++) {
      const date = addDays(lastStart, i);
      if (date <= today) m.set(date, 'period');
    }
    return m;
  }, [lastStart, periodLength, today]);

  const canGoPrev = monthStart(view.year, view.month) > earliest;
  const canGoNext = monthEnd(view.year, view.month) < today;

  const finish = async () => {
    if (!lastStart || saving) return;
    setSaving(true);
    try {
      await completeOnboarding({ language, cycleLength, periodLength, lastPeriodStart: lastStart });
      router.replace('/');
    } catch {
      Alert.alert(t('common.error'), t('onboarding.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const quick: { label: string; date: string }[] = [
    { label: t('common.today'), date: today },
    { label: t('common.yesterday'), date: addDays(today, -1) },
    { label: t('onboarding.daysAgo', { count: 3 }), date: addDays(today, -3) },
    { label: t('onboarding.daysAgo', { count: 7 }), date: addDays(today, -7) },
  ];

  return (
    <Screen>
      <View className="flex-row items-center justify-between mb-6">
        <View className="flex-row">
          {Array.from({ length: STEPS }, (_, i) => (
            <View key={i} className={`mr-2 h-2 rounded-full ${i === step ? 'w-8 bg-rose-500' : i < step ? 'w-2 bg-rose-300' : 'w-2 bg-rose-200'}`} />
          ))}
        </View>
        <Text className="text-xs font-semibold text-stone-500">{t('onboarding.step', { current: step + 1, total: STEPS })}</Text>
      </View>

      {step === 0 && (
        <View>
          <Text className="text-6xl mb-4">🌸</Text>
          <Text accessibilityRole="header" className="text-3xl font-bold text-stone-800">
            {t('onboarding.welcomeTitle')}
          </Text>
          <Text className="mt-3 text-base leading-6 text-stone-600">{t('onboarding.welcomeBody')}</Text>
          <View className="mt-4 self-start rounded-full bg-emerald-100 px-4 py-2">
            <Text className="text-sm font-semibold text-emerald-700">🔒 {t('onboarding.privacyNote')}</Text>
          </View>
          <Text className="mt-8 mb-3 text-base font-bold text-stone-800">{t('onboarding.chooseLanguage')}</Text>
          <LanguagePicker value={language} onChange={pickLanguage} />
        </View>
      )}

      {step === 1 && (
        <View>
          <Text accessibilityRole="header" className="text-3xl font-bold text-stone-800 mb-5">
            {t('onboarding.cycleTitle')}
          </Text>
          <Card className="mb-4">
            <NumberStepper
              label={t('onboarding.cycleLength')}
              value={cycleLength}
              min={CYCLE_LENGTH_RANGE.min}
              max={CYCLE_LENGTH_RANGE.max}
              onChange={setCycleLength}
              format={(n) => t('common.days', { count: n })}
            />
            <Text className="mt-1 text-sm leading-5 text-stone-500">{t('onboarding.cycleHint')}</Text>
          </Card>
          <Card>
            <NumberStepper
              label={t('onboarding.periodLength')}
              value={periodLength}
              min={PERIOD_LENGTH_RANGE.min}
              max={PERIOD_LENGTH_RANGE.max}
              onChange={setPeriodLength}
              format={(n) => t('common.days', { count: n })}
            />
            <Text className="mt-1 text-sm leading-5 text-stone-500">{t('onboarding.periodHint')}</Text>
          </Card>
        </View>
      )}

      {step === 2 && (
        <View>
          <Text accessibilityRole="header" className="text-3xl font-bold text-stone-800">
            {t('onboarding.lastTitle')}
          </Text>
          <Text className="mt-2 mb-4 text-base text-stone-500">{t('onboarding.lastHint')}</Text>

          <Text className="mb-2 text-sm font-semibold text-stone-500">{t('onboarding.quickPick')}</Text>
          <View className="flex-row flex-wrap mb-4" style={{ gap: 8 }}>
            {quick.map((q) => (
              <Chip key={q.date} label={q.label} selected={lastStart === q.date} onPress={() => pickDate(q.date)} />
            ))}
          </View>

          <Card className="p-3">
            <MonthHeader
              year={view.year}
              month={view.month}
              canPrev={canGoPrev}
              canNext={canGoNext}
              onPrev={() => setView((v) => shiftMonth(v.year, v.month, -1))}
              onNext={() => setView((v) => shiftMonth(v.year, v.month, 1))}
            />
            <CalendarGrid
              year={view.year}
              month={view.month}
              today={today}
              marks={marks}
              selected={lastStart}
              onSelect={pickDate}
              minDate={earliest}
              maxDate={today}
            />
          </Card>
          {lastStart ? (
            <Text accessibilityLiveRegion="polite" className="mt-3 text-center text-base font-semibold text-rose-600">
              {t('onboarding.selected', { date: long(lastStart) })}
            </Text>
          ) : null}
        </View>
      )}

      <View className="mt-8">
        {step < STEPS - 1 ? (
          <Button title={t('common.continue')} onPress={() => setStep((s) => s + 1)} />
        ) : (
          <Button title={t('onboarding.finish')} onPress={finish} disabled={!lastStart} loading={saving} emoji="🌸" />
        )}
        {step > 0 ? <Button title={t('common.back')} variant="ghost" onPress={() => setStep((s) => s - 1)} className="mt-2" /> : null}
      </View>
    </Screen>
  );
}
