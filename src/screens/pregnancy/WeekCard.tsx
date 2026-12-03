import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Text, View } from 'react-native';
import type { ModeTheme } from '../../constants/modes';
import { GUIDE_TEXT } from './guideText';
import { pick, type Lang, type PregnancyWeek } from './pregnancyData';

/** Baby-size icon that gently floats up and down (static if the phone has "reduce motion" on). */
function FloatingEmoji({ emoji }: { emoji: string }) {
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (cancelled || reduce) return;
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(y, { toValue: -8, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(y, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          ]),
        );
        loop.start();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [y]);

  return (
    <Animated.Text style={{ fontSize: 84, transform: [{ translateY: y }] }} accessibilityElementsHidden importantForAccessibility="no">
      {emoji}
    </Animated.Text>
  );
}

function Section({ icon, title, body, bg, ink }: { icon: string; title: string; body: string; bg: string; ink: string }) {
  return (
    <View className="mt-3 rounded-2xl p-4" style={{ backgroundColor: bg }} accessible accessibilityLabel={`${title}. ${body}`}>
      <Text className="mb-1.5 text-base font-bold" style={{ color: ink }}>
        {icon} {title}
      </Text>
      <Text className="text-base leading-6 text-stone-700">{body}</Text>
    </View>
  );
}

interface WeekCardProps {
  week: PregnancyWeek;
  lang: Lang;
  theme: ModeTheme;
  isCurrent: boolean;
}

/** The detail card for one pregnancy week. */
export function WeekCard({ week, lang, theme, isCurrent }: WeekCardProps) {
  const L = GUIDE_TEXT[lang];
  return (
    <View className="rounded-3xl bg-white p-4" style={{ borderWidth: 1, borderColor: theme.border }}>
      <View className="flex-row items-center justify-between">
        <Text accessibilityRole="header" className="text-2xl font-extrabold" style={{ color: theme.ink }}>
          {L.week(week.weekNumber)}
        </Text>
        <View className="rounded-full px-3 py-1" style={{ backgroundColor: theme.soft }}>
          <Text className="text-xs font-bold" style={{ color: theme.ink }}>
            {L.trimesterOf(week.trimester)} · {L.month(week.month)}
          </Text>
        </View>
      </View>
      {isCurrent ? (
        <Text className="mt-1 text-sm font-bold" style={{ color: theme.accent }}>
          📍 {L.currentWeek}
        </Text>
      ) : null}

      <View className="mt-3 items-center rounded-2xl py-5" style={{ backgroundColor: theme.border }}>
        <FloatingEmoji emoji={week.babySizeAlternative.emoji} />
        <Text className="mt-2 px-4 text-center text-xs font-bold uppercase" style={{ color: theme.ink }}>
          {L.babySize}
        </Text>
        <Text className="px-4 text-center text-lg font-bold" style={{ color: theme.ink }}>
          {pick(week.babySizeAlternative, lang)}
        </Text>
      </View>

      <Section icon="🧬" title={L.organs} body={pick(week.organDevelopment, lang)} bg="#f5f5f4" ink={theme.ink} />
      <Section icon="🩺" title={L.phenomena} body={pick(week.phenomena, lang)} bg={theme.border} ink={theme.ink} />
      <Section icon="🤱" title={L.mother} body={pick(week.motherChanges, lang)} bg={theme.soft} ink={theme.ink} />
    </View>
  );
}
