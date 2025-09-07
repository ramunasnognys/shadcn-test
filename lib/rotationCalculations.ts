import { 
  addDays, 
  differenceInDays, 
  startOfDay, 
  isToday,
  format,
  isSameDay,
  isAfter,
  isBefore
} from 'date-fns';
import { 
  RotationSchedule, 
  RotationDay, 
  RotationPeriod, 
  RotationStats, 
  RotationPattern 
} from './types';

/**
 * Calculate which day of the rotation cycle a given date falls on
 */
export function getRotationDayInfo(
  date: Date, 
  schedule: RotationSchedule
): RotationDay {
  const startDate = startOfDay(schedule.startDate);
  const targetDate = startOfDay(date);
  
  const daysSinceStart = differenceInDays(targetDate, startDate);
  const cycleDuration = schedule.pattern.daysOn + schedule.pattern.daysOff;
  
  // Handle negative days (before start date)
  if (daysSinceStart < 0) {
    const daysToAdd = Math.ceil(Math.abs(daysSinceStart) / cycleDuration) * cycleDuration;
    const adjustedDays = daysSinceStart + daysToAdd;
    const dayInCycle = adjustedDays % cycleDuration;
    const cycleNumber = Math.floor((daysSinceStart + daysToAdd) / cycleDuration) - Math.ceil(Math.abs(daysSinceStart) / cycleDuration);
    
    const isOnRig = schedule.isCurrentlyOnRig ? 
      dayInCycle < schedule.pattern.daysOn : 
      dayInCycle >= schedule.pattern.daysOff;
    
    return {
      date: targetDate,
      isOnRig,
      dayNumber: dayInCycle + 1,
      cycleNumber,
      isToday: isToday(targetDate)
    };
  }
  
  const dayInCycle = daysSinceStart % cycleDuration;
  const cycleNumber = Math.floor(daysSinceStart / cycleDuration);
  
  // Determine if on rig based on current status and rotation pattern
  const isOnRig = schedule.isCurrentlyOnRig ? 
    dayInCycle < schedule.pattern.daysOn : 
    dayInCycle >= schedule.pattern.daysOff;
  
  return {
    date: targetDate,
    isOnRig,
    dayNumber: dayInCycle + 1,
    cycleNumber,
    isToday: isToday(targetDate)
  };
}

/**
 * Generate rotation days for a given date range
 */
export function generateRotationDays(
  startDate: Date,
  endDate: Date,
  schedule: RotationSchedule
): RotationDay[] {
  const days: RotationDay[] = [];
  let currentDate = startOfDay(startDate);
  const end = startOfDay(endDate);
  
  while (!isAfter(currentDate, end)) {
    days.push(getRotationDayInfo(currentDate, schedule));
    currentDate = addDays(currentDate, 1);
  }
  
  return days;
}

/**
 * Get rotation periods (continuous on-rig or at-home periods) for a date range
 */
export function getRotationPeriods(
  startDate: Date,
  endDate: Date,
  schedule: RotationSchedule
): RotationPeriod[] {
  const rotationDays = generateRotationDays(startDate, endDate, schedule);
  const periods: RotationPeriod[] = [];
  
  if (rotationDays.length === 0) return periods;
  
  let currentPeriodStart = rotationDays[0].date;
  let currentPeriodIsOnRig = rotationDays[0].isOnRig;
  let currentCycleNumber = rotationDays[0].cycleNumber;
  
  for (let i = 1; i < rotationDays.length; i++) {
    const day = rotationDays[i];
    
    // If status changes, end current period and start new one
    if (day.isOnRig !== currentPeriodIsOnRig) {
      const periodEnd = addDays(day.date, -1);
      const dayCount = differenceInDays(periodEnd, currentPeriodStart) + 1;
      
      periods.push({
        id: `${format(currentPeriodStart, 'yyyy-MM-dd')}-${currentPeriodIsOnRig ? 'rig' : 'home'}`,
        startDate: currentPeriodStart,
        endDate: periodEnd,
        isOnRig: currentPeriodIsOnRig,
        dayCount,
        cycleNumber: currentCycleNumber
      });
      
      currentPeriodStart = day.date;
      currentPeriodIsOnRig = day.isOnRig;
      currentCycleNumber = day.cycleNumber;
    }
  }
  
  // Add the final period
  const lastDay = rotationDays[rotationDays.length - 1];
  const dayCount = differenceInDays(lastDay.date, currentPeriodStart) + 1;
  
  periods.push({
    id: `${format(currentPeriodStart, 'yyyy-MM-dd')}-${currentPeriodIsOnRig ? 'rig' : 'home'}`,
    startDate: currentPeriodStart,
    endDate: lastDay.date,
    isOnRig: currentPeriodIsOnRig,
    dayCount,
    cycleNumber: currentCycleNumber
  });
  
  return periods;
}

/**
 * Calculate current rotation statistics
 */
export function calculateRotationStats(
  schedule: RotationSchedule,
  referenceDate: Date = new Date()
): RotationStats {
  const today = startOfDay(referenceDate);
  const currentDayInfo = getRotationDayInfo(today, schedule);
  
  // Find the current period
  const cycleDuration = schedule.pattern.daysOn + schedule.pattern.daysOff;
  const periodStart = addDays(schedule.startDate, currentDayInfo.cycleNumber * cycleDuration);
  
  let currentPeriodEnd: Date;
  let nextPeriodStart: Date;
  let nextPeriodType: 'rig' | 'home';
  let currentPeriodTotalDays: number;
  
  if (currentDayInfo.isOnRig) {
    currentPeriodTotalDays = schedule.pattern.daysOn;
    currentPeriodEnd = addDays(
      schedule.isCurrentlyOnRig ? periodStart : addDays(periodStart, schedule.pattern.daysOff),
      schedule.pattern.daysOn - 1
    );
    nextPeriodStart = addDays(currentPeriodEnd, 1);
    nextPeriodType = 'home';
  } else {
    currentPeriodTotalDays = schedule.pattern.daysOff;
    currentPeriodEnd = addDays(
      schedule.isCurrentlyOnRig ? addDays(periodStart, schedule.pattern.daysOn) : periodStart,
      schedule.pattern.daysOff - 1
    );
    nextPeriodStart = addDays(currentPeriodEnd, 1);
    nextPeriodType = 'rig';
  }
  
  const currentPeriodDaysRemaining = differenceInDays(currentPeriodEnd, today) + 1;
  const daysUntilNextChange = Math.max(0, currentPeriodDaysRemaining - 1);
  
  return {
    daysUntilNextChange,
    currentPeriodDaysRemaining,
    currentPeriodTotalDays,
    nextPeriodType,
    nextPeriodStartDate: nextPeriodStart,
    totalCyclesCompleted: currentDayInfo.cycleNumber,
    currentStatus: currentDayInfo.isOnRig ? 'on-rig' : 'at-home'
  };
}

/**
 * Find the next rotation change date
 */
export function getNextRotationChange(
  schedule: RotationSchedule,
  fromDate: Date = new Date()
): Date {
  const stats = calculateRotationStats(schedule, fromDate);
  return stats.nextPeriodStartDate;
}

/**
 * Get upcoming rotation periods for planning purposes
 */
export function getUpcomingPeriods(
  schedule: RotationSchedule,
  count: number = 6,
  fromDate: Date = new Date()
): RotationPeriod[] {
  const startDate = startOfDay(fromDate);
  const cycleDuration = schedule.pattern.daysOn + schedule.pattern.daysOff;
  
  // Generate enough days to cover the requested periods
  const estimatedDays = count * Math.max(schedule.pattern.daysOn, schedule.pattern.daysOff);
  const endDate = addDays(startDate, estimatedDays);
  
  const periods = getRotationPeriods(startDate, endDate, schedule);
  
  // Filter to only future periods and limit count
  const futurePeriods = periods.filter(period => 
    !isBefore(period.startDate, startDate)
  ).slice(0, count);
  
  return futurePeriods;
}

/**
 * Validate a rotation schedule configuration
 */
export function validateRotationSchedule(schedule: Partial<RotationSchedule>): string[] {
  const errors: string[] = [];
  
  if (!schedule.pattern) {
    errors.push('Rotation pattern is required');
  } else {
    if (schedule.pattern.daysOn <= 0) {
      errors.push('Days on rig must be greater than 0');
    }
    if (schedule.pattern.daysOff <= 0) {
      errors.push('Days off must be greater than 0');
    }
    if (schedule.pattern.daysOn > 365) {
      errors.push('Days on rig cannot exceed 365');
    }
    if (schedule.pattern.daysOff > 365) {
      errors.push('Days off cannot exceed 365');
    }
  }
  
  if (!schedule.startDate) {
    errors.push('Start date is required');
  } else if (isAfter(schedule.startDate, addDays(new Date(), 365))) {
    errors.push('Start date cannot be more than 1 year in the future');
  }
  
  return errors;
}

/**
 * Calculate rotation efficiency metrics
 */
export function calculateRotationEfficiency(pattern: RotationPattern) {
  const totalDays = pattern.daysOn + pattern.daysOff;
  const workPercentage = (pattern.daysOn / totalDays) * 100;
  const homePercentage = (pattern.daysOff / totalDays) * 100;
  
  return {
    workPercentage: Math.round(workPercentage * 10) / 10,
    homePercentage: Math.round(homePercentage * 10) / 10,
    cycleDuration: totalDays,
    cyclesPerYear: Math.round((365 / totalDays) * 10) / 10,
    workDaysPerYear: Math.round((365 * workPercentage / 100) * 10) / 10
  };
}