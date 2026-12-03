import React, { useState } from 'react';
import { View } from 'react-native';
import { monthEnd, monthStart, parseISO, shiftMonth } from '../utils/dates';
import { CalendarGrid } from './CalendarGrid';
import { MonthHeader } from './MonthHeader';

interface DatePickerProps {
  value: string | null;
  today: string;
  min?: string;
  max?: string;
  onChange: (date: string) => void;
}

/** Month grid for choosing one date (reuses the calendar components). */
export function DatePicker({ value, today, min, max, onChange }: DatePickerProps) {
  const start = parseISO(value ?? today);
  const [view, setView] = useState({ year: start.getFullYear(), month: start.getMonth() });

  const prev = shiftMonth(view.year, view.month, -1);
  const next = shiftMonth(view.year, view.month, 1);

  return (
    <View>
      <MonthHeader
        year={view.year}
        month={view.month}
        onPrev={() => setView(prev)}
        onNext={() => setView(next)}
        canPrev={!min || monthEnd(prev.year, prev.month) >= min}
        canNext={!max || monthStart(next.year, next.month) <= max}
      />
      <CalendarGrid year={view.year} month={view.month} today={today} selected={value} onSelect={onChange} minDate={min} maxDate={max} />
    </View>
  );
}
