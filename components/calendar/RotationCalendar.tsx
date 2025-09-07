'use client';

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useCalendar } from '@/hooks/useCalendar';
import { RotationDay } from '@/lib/types';
import { format, isToday } from 'date-fns';
import { cn } from '@/lib/utils';

interface RotationCalendarProps {
  rotationDays: RotationDay[];
  onDateSelect?: (date: Date) => void;
  selectedDate?: Date | null;
  isLoading?: boolean;
}

export function RotationCalendar({ 
  rotationDays, 
  onDateSelect, 
  selectedDate: externalSelectedDate,
  isLoading 
}: RotationCalendarProps) {
  const {
    currentDate,
    selectedDate: internalSelectedDate,
    calendarCells,
    monthLabel,
    yearLabel,
    goToNextMonth,
    goToPreviousMonth,
    goToToday,
    selectDate,
    getWeekdays
  } = useCalendar(rotationDays, 1); // Start week on Monday

  const selectedDate = externalSelectedDate || internalSelectedDate;
  const weekdays = getWeekdays('short');

  const handleDateClick = (date: Date) => {
    selectDate(date);
    onDateSelect?.(date);
  };

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-8 bg-muted rounded w-1/2"></div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 42 }).map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-blue-600" />
            Rotation Calendar
          </CardTitle>
          
          {/* Month Navigation */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPreviousMonth}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex items-center gap-2 min-w-[140px] justify-center">
              <span className="font-semibold">{monthLabel}</span>
              <span className="text-muted-foreground">{yearLabel}</span>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={goToNextMonth}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              className="ml-2"
            >
              Today
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Weekday Headers */}
          {weekdays.map((day) => (
            <div 
              key={day} 
              className="h-8 flex items-center justify-center text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              {day}
            </div>
          ))}
          
          {/* Calendar Days */}
          {calendarCells.map((cell, index) => {
            const isSelected = selectedDate && 
              cell.date.toDateString() === selectedDate.toDateString();
            
            return (
              <motion.button
                key={`${cell.date.toISOString()}-${index}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDateClick(cell.date)}
                className={cn(
                  "h-12 rounded-lg border transition-all duration-200 relative overflow-hidden",
                  "flex items-center justify-center text-sm font-medium",
                  // Base styling
                  cell.isCurrentMonth 
                    ? "text-foreground" 
                    : "text-muted-foreground opacity-50",
                  // Today styling
                  cell.isToday && "ring-2 ring-blue-400 ring-offset-2",
                  // Selected styling
                  isSelected && "ring-2 ring-blue-600 ring-offset-2 bg-blue-50 dark:bg-blue-900/20",
                  // Rotation status styling
                  cell.isOnRig && cell.isCurrentMonth
                    ? "bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300"
                    : !cell.isOnRig && cell.isCurrentMonth
                    ? "bg-green-100 border-green-300 text-green-800 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300"
                    : "border-border hover:bg-muted/50",
                  // Weekend styling
                  cell.isWeekend && "bg-muted/30",
                  // Hover effects
                  "hover:shadow-sm hover:border-foreground/20"
                )}
              >
                {/* Day Number */}
                <span className="relative z-10">
                  {format(cell.date, 'd')}
                </span>
                
                {/* Rotation Indicator */}
                {cell.isCurrentMonth && (
                  <div 
                    className={cn(
                      "absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 rounded-full",
                      cell.isOnRig ? "bg-blue-600" : "bg-green-600"
                    )}
                  />
                )}
                
                {/* Today Indicator */}
                {cell.isToday && (
                  <div className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 pt-4 border-t">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-600"></div>
            <span className="text-sm text-muted-foreground">On Rig</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-600"></div>
            <span className="text-sm text-muted-foreground">At Home</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span className="text-sm text-muted-foreground">Today</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}