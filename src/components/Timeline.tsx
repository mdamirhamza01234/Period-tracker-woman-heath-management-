import React from 'react';
import { Text, View } from 'react-native';

export interface TimelineStep {
  id: string;
  /** Short text inside the circle, e.g. "1". */
  marker: string;
  /** "Day 1", "2 weeks after" … */
  when: string;
  title: string;
  body: string;
  points?: string[];
}

interface TimelineColors {
  line: string;
  node: string;
  nodeText: string;
  card: string;
  border: string;
  ink: string;
  whenBg: string;
}

/** Vertical step-by-step timeline: numbered circles joined by a line, one card per step. */
export function Timeline({ steps, colors }: { steps: TimelineStep[]; colors: TimelineColors }) {
  return (
    <View>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <View key={step.id} className="flex-row" accessible accessibilityLabel={`${step.when}. ${step.title}. ${step.body}. ${(step.points ?? []).join('. ')}`}>
            <View className="items-center" style={{ width: 44 }}>
              <View className="items-center justify-center rounded-full" style={{ width: 36, height: 36, backgroundColor: colors.node }}>
                <Text className="text-base font-extrabold" style={{ color: colors.nodeText }}>
                  {step.marker}
                </Text>
              </View>
              {!last ? <View style={{ flex: 1, width: 3, marginVertical: 4, borderRadius: 2, backgroundColor: colors.line }} /> : null}
            </View>
            <View className="flex-1 pb-4 pl-2">
              <View className="rounded-2xl p-4" style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}>
                <View className="self-start rounded-full px-3 py-1" style={{ backgroundColor: colors.whenBg }}>
                  <Text className="text-xs font-bold" style={{ color: colors.ink }}>
                    {step.when}
                  </Text>
                </View>
                <Text className="mt-2 text-lg font-bold leading-6" style={{ color: colors.ink }}>
                  {step.title}
                </Text>
                <Text className="mt-1 text-base leading-6 text-stone-700">{step.body}</Text>
                {step.points?.map((pt, k) => (
                  <View key={k} className="mt-2 flex-row">
                    <Text className="mr-2 text-base" style={{ color: colors.node }}>
                      •
                    </Text>
                    <Text className="flex-1 text-base leading-6 text-stone-700">{pt}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
