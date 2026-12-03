/**
 * Menu → "Track cycle symptoms"
 * A tap-friendly emoji grid for today's symptoms, a 7-day history, and a section of
 * cultural home-remedy (gharelu nuskhe) cards. The remedy texts are the ones already
 * translated in all six languages under insights.remedies.
 */
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card, ScreenHeader, SectionTitle } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { EmojiOption } from '../../components/EmojiOption';
import { Screen } from '../../components/Screen';
import { REMEDY_EMOJI, REMEDY_IDS, type RemedyId } from '../../constants/options';
import { SYMPTOM_EMOJI, SYMPTOM_IDS, SYMPTOM_REMEDY, type SymptomId } from '../../constants/symptoms';
import { useCycle, useExtras, useMode } from '../../context';
import { useDateFormat } from '../../localization/format';
import { addDays } from '../../utils/dates';

interface Remedy {
  title: string;
  items: { name: string; how: string }[];
  caution: string;
}

export function CycleSymptomsScreen() {
  const { t } = useTranslation();
  const { t: tm } = useTranslation('menu');
  const { theme } = useMode();
  const { short } = useDateFormat();
  const { today } = useCycle();
  const { extras, toggleSymptom } = useExtras();

  const [remedyId, setRemedyId] = useState<RemedyId>('cramps');
  const [openItem, setOpenItem] = useState<number | null>(0);

  const todays = extras.symptoms[today] ?? [];
  const remedy = t(`insights.remedies.${remedyId}`, { returnObjects: true }) as unknown as Remedy;

  const history = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5, 6]
        .map((i) => addDays(today, -i))
        .map((date) => ({ date, ids: (extras.symptoms[date] ?? []) as string[] }))
        .filter((d) => d.ids.length > 0),
    [extras.symptoms, today],
  );

  const onTap = (id: SymptomId) => {
    toggleSymptom(today, id);
    const match = SYMPTOM_REMEDY[id];
    if (match && !todays.includes(id)) {
      setRemedyId(match); // jump to the matching remedy when a symptom is switched on
      setOpenItem(0);
    }
  };

  return (
    <Screen menu back padBottom>
      <ScreenHeader title={tm('modes.symptoms.title')} subtitle={tm('modes.symptoms.desc')} />

      <Card>
        <SectionTitle>{tm('symptoms.gridTitle')}</SectionTitle>
        <Text className="mb-3 text-sm text-stone-600">{tm('symptoms.gridHint')}</Text>
        <View className="-m-1 flex-row flex-wrap">
          {SYMPTOM_IDS.map((id) => (
            <View key={id} className="w-1/3 p-1">
              <EmojiOption emoji={SYMPTOM_EMOJI[id]} label={tm(`symptoms.items.${id}`)} selected={todays.includes(id)} onPress={() => onTap(id)} />
            </View>
          ))}
        </View>
        <Text className="mt-3 text-sm font-semibold" style={{ color: theme.accent }} accessibilityLiveRegion="polite">
          {tm('symptoms.selected', { count: todays.length })}
        </Text>
      </Card>

      <Card className="mt-4">
        <SectionTitle>🗓️ {tm('symptoms.historyTitle')}</SectionTitle>
        {history.length === 0 ? (
          <Text className="text-sm text-stone-500">{tm('symptoms.historyEmpty')}</Text>
        ) : (
          history.map((d, i) => (
            <View key={d.date} className={`flex-row items-center py-2.5 ${i > 0 ? 'border-t' : ''}`} style={{ borderColor: theme.border }}>
              <Text className="w-16 text-sm font-semibold text-stone-600">{d.date === today ? t('common.today') : short(d.date)}</Text>
              <Text className="flex-1 text-xl">{d.ids.map((id) => SYMPTOM_EMOJI[id as SymptomId] ?? '•').join(' ')}</Text>
            </View>
          ))
        )}
      </Card>

      {/* Home remedies */}
      <View className="mb-3 mt-6 px-1">
        <Text className="text-xl font-bold text-stone-800">🫖 {t('insights.remediesTitle')}</Text>
        <Text className="mt-1 text-sm leading-5 text-stone-500">{tm('symptoms.remedyHint')}</Text>
      </View>
      <View className="mb-3 flex-row flex-wrap" style={{ gap: 8 }}>
        {REMEDY_IDS.map((id) => (
          <Chip
            key={id}
            emoji={REMEDY_EMOJI[id]}
            label={(t(`insights.remedies.${id}`, { returnObjects: true }) as unknown as Remedy).title}
            selected={remedyId === id}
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
              key={i}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpenItem(open ? null : i)}
              className={`py-3 ${i > 0 ? 'border-t' : ''}`}
              style={{ borderColor: theme.border }}
            >
              <View className="flex-row items-center justify-between">
                <Text className="flex-1 pr-2 text-base font-semibold text-stone-800">{item.name}</Text>
                <Text className="text-stone-400">{open ? '▲' : '▼'}</Text>
              </View>
              {open ? <Text className="mt-2 text-base leading-6 text-stone-600">{item.how}</Text> : null}
            </Pressable>
          );
        })}
        <Text className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-4 text-amber-900">⚠️ {remedy.caution}</Text>
      </Card>
    </Screen>
  );
}
