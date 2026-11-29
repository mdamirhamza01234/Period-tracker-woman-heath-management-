import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { DailyLog, DayMarks, MarkKind } from '../types';
import { monthMatrix } from '../utils/dates';

interface CalendarGridProps {
  year: number;
  /** 0 = January */
  month: number;
  today: string;
  marks?: DayMarks;
  logs?: Map<string, DailyLog>;
  selected?: string | null;
  onSelect?: (date: string) => void;
  /** Dates before this are disabled. */
  minDate?: string;
  /** Dates after this are disabled (e.g. today when picking a past date). */
  maxDate?: string;
}

const KIND_STYLE: Record<MarkKind, { box: string; text: string }> = {
  period: { box: 'bg-rose-500', text: 'text-white' },
  predictedPeriod: { box: 'bg-rose-100', text: 'text-rose-700' },
  fertile: { box: 'bg-violet-100', text: 'text-violet-700' },
  ovulation: { box: 'bg-violet-400', text: 'text-white' },
};

function CalendarGridBase({ year, month, today, marks, logs, selected, onSelect, minDate, maxDate }: CalendarGridProps) {
  const { t } = useTranslation();
  const weekdays = t('calendar.weekdays', { returnObjects: true }) as unknown as string[];
  const weeks = monthMatrix(year, month);

  return (
    <View>
      <View className="flex-row mb-1">
        {weekdays.map((w, i) => (
          <View key={i} className="flex-1 items-center py-1">
            <Text className="text-[11px] font-semibold text-stone-400" numberOfLines={1}>
              {w}
            </Text>
          </View>
        ))}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} className="flex-row">
          {week.map((date, di) => {
            if (!date) return <View key={di} className="flex-1 aspect-square" />;

            const kind = marks?.get(date);
            const style = kind ? KIND_STYLE[kind] : { box: 'bg-transparent', text: 'text-stone-700' };
            const log = logs?.get(date);
            const disabled = (!!minDate && date < minDate) || (!!maxDate && date > maxDate);
            const isToday = date === today;
            const isSelected = date === selected;
            const day = Number(date.slice(8));

            return (
              <View key={di} className="flex-1 aspect-square p-0.5">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={date}
                  accessibilityState={{ selected: isSelected, disabled }}
                  disabled={disabled || !onSelect}
                  onPress={() => onSelect?.(date)}
                  className={`flex-1 rounded-full border-2 ${
                    isSelected ? 'border-stone-800' : isToday ? 'border-rose-400' : 'border-transparent'
                  } ${disabled ? 'opacity-30' : ''}`}
                >
                  <View className={`flex-1 items-center justify-center rounded-full ${style.box}`}>
                    <Text className={`text-sm font-semibold ${style.text}`}>{day}</Text>
                    {log ? (
                      <View className="absolute bottom-0.5 flex-row" style={{ gap: 2 }}>
                        <View className="h-1 w-1 rounded-full bg-stone-500" />
                        {log.vrat ? <View className="h-1 w-1 rounded-full bg-amber-500" /> : null}
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export const CalendarGrid = memo(CalendarGridBase);

export function LegendDot({ colorClass, label }: { colorClass: string; label: string }) {
  return (
    <View className="flex-row items-center mr-4 mb-2">
      <View className={`h-3.5 w-3.5 rounded-full mr-1.5 ${colorClass}`} />
      <Text className="text-xs text-stone-600">{label}</Text>
    </View>
  );
}
