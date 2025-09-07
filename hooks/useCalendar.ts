'use client';

import { useState, useCallback, useMemo } from 'react';
import { 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  addDays, 
  addMonths, 
  subMonths,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  startOfDay
} from 'date-fns';
import { RotationDay, CalendarView } from '@/lib/types';

interface CalendarCell extends RotationDay {
  isCurrentMonth: boolean;
  isSelected: boolean;
  isWeekend: boolean;
}

interface UseCalendarReturn {
  currentDate: Date;
  selectedDate: Date | null;
  calendarView: CalendarView;
  calendarCells: CalendarCell[];
  monthLabel: string;
  yearLabel: string;
  goToNextMonth: () => void;
  goToPreviousMonth: () => void;
  goToToday: () => void;
  goToDate: (date: Date) => void;
  selectDate: (date: Date) => void;
  setCalendarView: (view: CalendarView) => void;
  getWeekdays: (format?: 'short' | 'long') => string[];
  isDateInCurrentMonth: (date: Date) => boolean;
}

/**
 * Custom hook for managing calendar state and navigation
 */
export function useCalendar(
  rotationDays: RotationDay[] = [],
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6 = 1 // 0 = Sunday, 1 = Monday
): UseCalendarReturn {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [calendarView, setCalendarView] = useState<CalendarView>('month');

  // Memoized calendar calculations
  const calendarCells = useMemo((): CalendarCell[] => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart, { weekStartsOn });
    const endDate = endOfWeek(monthEnd, { weekStartsOn });

    const cells: CalendarCell[] = [];
    let day = startDate;

    while (day <= endDate) {
      const dayStart = startOfDay(day);
      
      // Find rotation data for this day
      const rotationDay = rotationDays.find(rd => 
        isSameDay(rd.date, dayStart)
      );

      // Create default rotation day if none found
      const rotationData: RotationDay = rotationDay || {
        date: dayStart,
        isOnRig: false,
        dayNumber: 0,
        cycleNumber: 0,
        isToday: isToday(dayStart)
      };

      const cell: CalendarCell = {
        ...rotationData,
        isCurrentMonth: isSameMonth(day, currentDate),
        isSelected: selectedDate ? isSameDay(day, selectedDate) : false,
        isWeekend: day.getDay() === 0 || day.getDay() === 6, // Sunday or Saturday
        isToday: isToday(dayStart)
      };

      cells.push(cell);
      day = addDays(day, 1);
    }

    return cells;
  }, [currentDate, rotationDays, selectedDate, weekStartsOn]);

  const monthLabel = useMemo(() => 
    format(currentDate, 'MMMM'), 
    [currentDate]
  );

  const yearLabel = useMemo(() => 
    format(currentDate, 'yyyy'), 
    [currentDate]
  );

  const goToNextMonth = useCallback(() => {
    setCurrentDate(prev => addMonths(prev, 1));
  }, []);

  const goToPreviousMonth = useCallback(() => {
    setCurrentDate(prev => subMonths(prev, 1));
  }, []);

  const goToToday = useCallback(() => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  }, []);

  const goToDate = useCallback((date: Date) => {
    setCurrentDate(date);
    setSelectedDate(date);
  }, []);

  const selectDate = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  const getWeekdays = useCallback((formatType: 'short' | 'long' = 'short'): string[] => {
    const weekdays: string[] = [];
    const startDate = startOfWeek(new Date(), { weekStartsOn });

    for (let i = 0; i < 7; i++) {
      const day = addDays(startDate, i);
      const formatted = formatType === 'short' 
        ? format(day, 'EEE') // Mon, Tue, Wed...
        : format(day, 'EEEE'); // Monday, Tuesday, Wednesday...
      weekdays.push(formatted);
    }

    return weekdays;
  }, [weekStartsOn]);

  const isDateInCurrentMonth = useCallback((date: Date): boolean => {
    return isSameMonth(date, currentDate);
  }, [currentDate]);

  return {
    currentDate,
    selectedDate,
    calendarView,
    calendarCells,
    monthLabel,
    yearLabel,
    goToNextMonth,
    goToPreviousMonth,
    goToToday,
    goToDate,
    selectDate,
    setCalendarView,
    getWeekdays,
    isDateInCurrentMonth
  };
}