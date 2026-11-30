import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Alert } from '../utils/dialog';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Card, SectionTitle } from '../components/Card';
import { EmojiOption } from '../components/EmojiOption';
import { WaterTracker } from '../components/WaterTracker';
import { COLORS, CRAMP_OPTIONS, FLOW_OPTIONS, MOOD_OPTIONS } from '../constants/options';
import { useCycle } from '../context';
import { useDateFormat } from '../localization/format';
import type { DailyLog, Flow, Mood } from '../types';
import { addDays, isValidISO } from '../utils/dates';
import { emptyLog, isLogEmpty } from '../utils/logs';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function LogScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { long } = useDateFormat();
  const { today, logsByDate, saveLog, removeLog } = useCycle();
  const params = useLocalSearchParams<{ date?: string }>();

  const initialDate = isValidISO(params.date) && params.date <= today ? params.date : today;
  const [date, setDate] = useState(initialDate);
  const [draft, setDraft] = useState<DailyLog>(() => logsByDate.get(initialDate) ?? emptyLog(initialDate));
  const [saving, setSaving] = useState(false);

  const stored = logsByDate.get(date);

  // Load the stored log whenever the day changes.
  useEffect(() => {
    setDraft(logsByDate.get(date) ?? emptyLog(date));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(stored ?? emptyLog(date)), [draft, stored, date]);

  const patch = useCallback((changes: Partial<DailyLog>) => setDraft((d) => ({ ...d, ...changes })), []);

  const setFlow = (flow: Flow) => {
    if (draft.flow === flow) patch({ flow: null, isPeriod: false });
    else patch({ flow, isPeriod: true });
  };

  const confirmDiscard = (then: () => void) => {
    if (!dirty) return then();
    Alert.alert(t('log.discardTitle'), t('log.discardBody'), [
      { text: t('log.keepEditing'), style: 'cancel' },
      { text: t('log.discard'), style: 'destructive', onPress: then },
    ]);
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await saveLog({ ...draft, notes: draft.notes.trim() });
      close();
    } catch {
      Alert.alert(t('common.error'), t('log.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const clear = () => {
    Alert.alert(t('log.clearTitle'), t('log.clearBody', { date: long(date) }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await removeLog(date);
            close();
          } catch {
            Alert.alert(t('common.error'), t('log.saveError'));
          }
        },
      },
    ]);
  };

  const canNext = date < today;

  return (
    <KeyboardAvoidingView className="flex-1 bg-rose-50" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View className="flex-1" style={{ paddingTop: Platform.OS === 'ios' ? 16 : insets.top }}>
        {/* header */}
        <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            onPress={() => confirmDiscard(close)}
            className="h-11 w-11 items-center justify-center rounded-full bg-white border border-rose-100"
          >
            <Text className="text-lg text-stone-700">✕</Text>
          </Pressable>
          <View className="flex-row items-center">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('log.prevDay')}
              onPress={() => confirmDiscard(() => setDate(addDays(date, -1)))}
              className="h-11 w-11 items-center justify-center rounded-full bg-rose-100"
            >
              <Text className="text-xl font-bold text-rose-600">‹</Text>
            </Pressable>
            <View className="mx-3 items-center">
              <Text className="text-base font-bold text-stone-800">{long(date)}</Text>
              {date === today ? <Text className="text-xs font-semibold text-rose-500">{t('common.today')}</Text> : null}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('log.nextDay')}
              disabled={!canNext}
              onPress={() => confirmDiscard(() => setDate(addDays(date, 1)))}
              className={`h-11 w-11 items-center justify-center rounded-full bg-rose-100 ${canNext ? '' : 'opacity-30'}`}
            >
              <Text className="text-xl font-bold text-rose-600">›</Text>
            </Pressable>
          </View>
          <View className="w-11" />
        </View>

        <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View className="px-5 pb-6">
            <Text accessibilityRole="header" className="mb-4 text-3xl font-bold text-stone-800">
              {t('log.title')}
            </Text>

            {/* flow */}
            <Card className="mb-4">
              <SectionTitle className="mb-1">🩸 {t('log.flow')}</SectionTitle>
              <Text className="mb-3 text-xs text-stone-400">{t('log.flowHint')}</Text>
              <View className="flex-row" style={{ gap: 8 }}>
                {FLOW_OPTIONS.map((f) => (
                  <EmojiOption
                    key={f.id}
                    className="flex-1"
                    emoji={f.emoji}
                    label={t(`log.flow${cap(f.id)}`)}
                    selected={draft.flow === f.id}
                    onPress={() => setFlow(f.id)}
                  />
                ))}
              </View>
              <View className="mt-3 flex-row items-center justify-between border-t border-rose-100 pt-3">
                <Text className="flex-1 pr-3 text-base font-semibold text-stone-800">{t('calendar.kindPeriod')}</Text>
                <Switch
                  value={draft.isPeriod}
                  onValueChange={(v) => patch(v ? { isPeriod: true } : { isPeriod: false, flow: null })}
                  trackColor={{ false: '#e7e5e4', true: '#fda4af' }}
                  thumbColor={draft.isPeriod ? COLORS.rose500 : '#ffffff'}
                  accessibilityLabel={t('calendar.kindPeriod')}
                />
              </View>
            </Card>

            {/* mood */}
            <Card className="mb-4">
              <SectionTitle>😊 {t('log.mood')}</SectionTitle>
              <View className="flex-row flex-wrap" style={{ gap: 8 }}>
                {MOOD_OPTIONS.map((m) => (
                  <EmojiOption
                    key={m.id}
                    className="w-[31%]"
                    emoji={m.emoji}
                    label={t(`log.mood${cap(m.id)}`)}
                    selected={draft.mood === m.id}
                    onPress={() => patch({ mood: draft.mood === m.id ? null : (m.id as Mood) })}
                  />
                ))}
              </View>
            </Card>

            {/* cramps */}
            <Card className="mb-4">
              <SectionTitle>⚡ {t('log.cramps')}</SectionTitle>
              <View className="flex-row" style={{ gap: 6 }}>
                {CRAMP_OPTIONS.map((c) => (
                  <EmojiOption
                    key={c.id}
                    className="flex-1"
                    emoji={c.emoji}
                    label={t(`log.cramp${cap(c.id)}`)}
                    selected={draft.cramps === c.level}
                    onPress={() => patch({ cramps: c.level })}
                  />
                ))}
              </View>
            </Card>

            {/* water */}
            <Card className="mb-4">
              <SectionTitle>💧 {t('log.water')}</SectionTitle>
              <WaterTracker glasses={draft.water} onChange={(water) => patch({ water })} />
            </Card>

            {/* vrat */}
            <Card className="mb-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-base font-bold text-stone-800">🪔 {t('log.vrat')}</Text>
                  <Text className="mt-1 text-xs leading-4 text-stone-500">{t('log.vratHint')}</Text>
                </View>
                <Switch
                  value={draft.vrat}
                  onValueChange={(vrat) => patch({ vrat })}
                  trackColor={{ false: '#e7e5e4', true: '#fcd34d' }}
                  thumbColor={draft.vrat ? '#f59e0b' : '#ffffff'}
                  accessibilityLabel={t('log.vrat')}
                />
              </View>
              {draft.vrat ? (
                <View className="mt-3 rounded-2xl bg-amber-50 p-3">
                  <Text className="text-sm leading-5 text-amber-900">{t('log.vratTip')}</Text>
                </View>
              ) : null}
            </Card>

            {/* notes */}
            <Card>
              <SectionTitle>📝 {t('log.notes')}</SectionTitle>
              <TextInput
                value={draft.notes}
                onChangeText={(notes) => patch({ notes })}
                placeholder={t('log.notesPlaceholder')}
                placeholderTextColor="#a8a29e"
                multiline
                maxLength={500}
                textAlignVertical="top"
                className="min-h-[90px] rounded-2xl border border-rose-100 bg-rose-50 p-3 text-base text-stone-800"
              />
            </Card>

            {stored && !isLogEmpty(stored) ? (
              <Button title={t('log.clear')} variant="danger" className="mt-4" onPress={clear} />
            ) : null}
          </View>
        </ScrollView>

        <View className="border-t border-rose-100 bg-rose-50 px-5 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
          <Button title={t('log.save')} onPress={save} loading={saving} disabled={!dirty} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
