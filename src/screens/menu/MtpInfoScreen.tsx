/**
 * Menu → "MTP Info" (medical termination of pregnancy).
 *
 * A calm, information-only page about what usually happens after a doctor-supervised medical
 * abortion. It never gives doses or instructions for taking medicines, stores nothing, and keeps
 * a safety warning pinned at the top the whole time. All texts live in the "menu" namespace
 * (src/localization/menuStrings.ts → mtp.*) in English and Hindi.
 */
import React from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { TopBar } from '../../components/MenuButton';
import { Screen } from '../../components/Screen';
import { Timeline, type TimelineStep } from '../../components/Timeline';

// Calm lavender + mint palette, deliberately separate from the mode colours.
const P = {
  bg: '#f6f3ff',
  card: '#ffffff',
  border: '#e4dcf7',
  accent: '#6b5b9a',
  soft: '#ece6fb',
  mint: '#e3f5ee',
  mintBorder: '#bfe6d6',
  ink: '#3b3358',
  warnBg: '#fff1f2',
  warnBorder: '#fb7185',
  warnInk: '#9f1239',
  redBg: '#fef2f2',
  redBorder: '#f87171',
  redInk: '#991b1b',
};

interface Step {
  when: string;
  title: string;
  body: string;
  points: string[];
}

function Bullets({ items, color }: { items: string[]; color: string }) {
  return (
    <>
      {items.map((item, i) => (
        <View key={i} className="mt-2 flex-row">
          <Text className="mr-2 text-base" style={{ color }}>
            •
          </Text>
          <Text className="flex-1 text-base leading-6 text-stone-700">{item}</Text>
        </View>
      ))}
    </>
  );
}

export function MtpInfoScreen() {
  const { t: tm } = useTranslation('menu');

  const steps = tm('mtp.steps', { returnObjects: true }) as unknown as Step[];
  const redFlags = tm('mtp.redFlags', { returnObjects: true }) as unknown as string[];
  const care = tm('mtp.care', { returnObjects: true }) as unknown as string[];
  const questions = tm('mtp.questions', { returnObjects: true }) as unknown as string[];

  const timeline: TimelineStep[] = steps.map((s, i) => ({ id: String(i), marker: String(i + 1), ...s }));
  const call = (url: string) => void Linking.openURL(url).catch(() => {});

  return (
    <Screen scroll={false} padBottom background={P.bg}>
      <View className="flex-1">
        <View className="px-5 pt-4">
          <TopBar back badge={{ emoji: '💜', text: tm('mtp.badge') }} />

          {/* Always visible: stays above the scrolling content. */}
          <View
            accessible
            accessibilityRole="alert"
            className="mb-2 rounded-2xl p-3"
            style={{ backgroundColor: P.warnBg, borderWidth: 2, borderColor: P.warnBorder }}
          >
            <Text className="text-xs font-extrabold uppercase" style={{ color: P.warnInk }}>
              ⚠️ {tm('mtp.warningTitle')}
            </Text>
            <Text className="mt-1 text-sm font-bold leading-5" style={{ color: P.warnInk }}>
              {tm('mtp.warning')}
            </Text>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
          <Text accessibilityRole="header" className="mt-2 text-2xl font-bold" style={{ color: P.ink }}>
            {tm('mtp.title')}
          </Text>
          <Text className="mt-1 text-base leading-6 text-stone-600">{tm('mtp.subtitle')}</Text>

          <View className="mt-4 rounded-2xl p-4" style={{ backgroundColor: P.warnBg, borderWidth: 1, borderColor: P.warnBorder }}>
            <Text className="text-base leading-6" style={{ color: P.warnInk }}>
              {tm('mtp.warningMore')}
            </Text>
          </View>

          <View className="mt-3 rounded-2xl p-4" style={{ backgroundColor: P.soft }}>
            <Text className="text-base leading-6" style={{ color: P.ink }}>
              🤍 {tm('mtp.intro')}
            </Text>
          </View>

          {/* Timeline */}
          <Text accessibilityRole="header" className="mb-1 mt-7 text-xl font-bold" style={{ color: P.ink }}>
            {tm('mtp.timelineTitle')}
          </Text>
          <Text className="mb-4 text-sm text-stone-500">{tm('mtp.timelineHint')}</Text>
          <Timeline
            steps={timeline}
            colors={{ line: P.border, node: P.accent, nodeText: '#ffffff', card: P.card, border: P.border, ink: P.ink, whenBg: P.soft }}
          />

          {/* Emergency red flags */}
          <View
            className="mt-3 rounded-3xl p-5"
            style={{ backgroundColor: P.redBg, borderWidth: 2, borderColor: P.redBorder }}
            accessible
            accessibilityLabel={`${tm('mtp.redFlagsTitle')}. ${redFlags.join('. ')}. ${tm('mtp.redFlagsAction')}`}
          >
            <Text accessibilityRole="header" className="text-xl font-extrabold" style={{ color: P.redInk }}>
              🚨 {tm('mtp.redFlagsTitle')}
            </Text>
            <Bullets items={redFlags} color={P.redInk} />
            <View className="mt-4 rounded-2xl p-3" style={{ backgroundColor: P.redInk }}>
              <Text className="text-base font-semibold leading-6 text-white">{tm('mtp.redFlagsAction')}</Text>
            </View>
            <Button title={`📞 ${tm('mtp.call112')}`} variant="danger" className="mt-3" onPress={() => call('tel:112')} />
          </View>

          {/* Self-care */}
          <View className="mt-5 rounded-3xl p-5" style={{ backgroundColor: P.mint, borderWidth: 1, borderColor: P.mintBorder }}>
            <Text accessibilityRole="header" className="text-lg font-bold" style={{ color: P.ink }}>
              🌿 {tm('mtp.careTitle')}
            </Text>
            <Bullets items={care} color={P.accent} />
          </View>

          {/* Feelings + support */}
          <View className="mt-4 rounded-3xl p-5" style={{ backgroundColor: P.card, borderWidth: 1, borderColor: P.border }}>
            <Text accessibilityRole="header" className="text-lg font-bold" style={{ color: P.ink }}>
              💜 {tm('mtp.feelingsTitle')}
            </Text>
            <Text className="mt-2 text-base leading-6 text-stone-700">{tm('mtp.feelings')}</Text>
            <Button title={`📞 ${tm('mtp.callHelpline')}`} variant="secondary" className="mt-3" onPress={() => call('tel:14416')} />
          </View>

          {/* Rights */}
          <View className="mt-4 rounded-3xl p-5" style={{ backgroundColor: P.card, borderWidth: 1, borderColor: P.border }}>
            <Text accessibilityRole="header" className="text-lg font-bold" style={{ color: P.ink }}>
              ⚖️ {tm('mtp.rightsTitle')}
            </Text>
            <Text className="mt-2 text-base leading-6 text-stone-700">{tm('mtp.rights')}</Text>
          </View>

          {/* Questions */}
          <View className="mt-4 rounded-3xl p-5" style={{ backgroundColor: P.card, borderWidth: 1, borderColor: P.border }}>
            <Text accessibilityRole="header" className="text-lg font-bold" style={{ color: P.ink }}>
              🩺 {tm('mtp.questionsTitle')}
            </Text>
            <Bullets items={questions} color={P.accent} />
          </View>

          <Text className="mt-5 px-2 text-center text-xs leading-4 text-stone-400">{tm('mtp.footer')}</Text>
        </ScrollView>
      </View>
    </Screen>
  );
}
