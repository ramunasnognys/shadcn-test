'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { addMonths, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { useRotationData } from '@/hooks/useRotationData';
import { 
  RotationCalendar, 
  CalendarLegend, 
  DateDetails 
} from '@/components/calendar';

export function CalendarPage() {
  const { 
    schedule, 
    isLoading, 
    getRotationDaysForRange,
    getCurrentDayInfo
  } = useRotationData();
  
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [calendarDate, setCalendarDate] = useState(new Date());

  // Generate rotation days for the current calendar month
  const monthStart = startOfMonth(calendarDate);
  const monthEnd = endOfMonth(calendarDate);
  const rotationDays = getRotationDaysForRange(monthStart, monthEnd);

  // Get selected date rotation info
  const selectedDateInfo = selectedDate 
    ? rotationDays.find(day => 
        day.date.toDateString() === selectedDate.toDateString()
      ) || null
    : null;

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold tracking-tight">Rotation Calendar</h1>
        <p className="text-muted-foreground">
          View your rotation schedule in calendar format. Click on any date for details.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Calendar - Takes up 2 columns on xl screens */}
        <div className="xl:col-span-2">
          <RotationCalendar
            rotationDays={rotationDays}
            onDateSelect={handleDateSelect}
            selectedDate={selectedDate}
            isLoading={isLoading}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Selected Date Details */}
          {selectedDate && (
            <DateDetails
              selectedDate={selectedDate}
              rotationDay={selectedDateInfo}
              onClose={() => setSelectedDate(null)}
            />
          )}

          {/* Calendar Legend */}
          <CalendarLegend />
        </div>
      </div>
    </div>
  );
}