'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  RotationSchedule, 
  RotationStats, 
  RotationDay, 
  RotationPeriod,
  ROTATION_PATTERNS 
} from '@/lib/types';
import { 
  calculateRotationStats,
  generateRotationDays,
  getUpcomingPeriods,
  validateRotationSchedule,
  getRotationDayInfo
} from '@/lib/rotationCalculations';
import { 
  saveRotationSchedule, 
  loadRotationSchedule 
} from '@/lib/storage';

interface UseRotationDataReturn {
  schedule: RotationSchedule | null;
  stats: RotationStats | null;
  isLoading: boolean;
  error: string | null;
  createSchedule: (schedule: Omit<RotationSchedule, 'id' | 'createdAt' | 'updatedAt'>) => boolean;
  updateSchedule: (updates: Partial<RotationSchedule>) => boolean;
  deleteSchedule: () => boolean;
  refreshStats: () => void;
  getRotationDaysForRange: (startDate: Date, endDate: Date) => RotationDay[];
  getUpcomingRotationPeriods: (count?: number) => RotationPeriod[];
  getCurrentDayInfo: () => RotationDay | null;
}

/**
 * Custom hook for managing rotation schedule data and calculations
 */
export function useRotationData(): UseRotationDataReturn {
  const [schedule, setSchedule] = useState<RotationSchedule | null>(null);
  const [stats, setStats] = useState<RotationStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial data from localStorage
  useEffect(() => {
    try {
      const savedSchedule = loadRotationSchedule();
      if (savedSchedule) {
        setSchedule(savedSchedule);
        setStats(calculateRotationStats(savedSchedule));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load rotation data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-refresh stats daily
  useEffect(() => {
    if (!schedule) return;

    const refreshStats = () => {
      try {
        const newStats = calculateRotationStats(schedule);
        setStats(newStats);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to refresh stats');
      }
    };

    // Refresh immediately
    refreshStats();

    // Set up interval to refresh at midnight
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const msUntilMidnight = tomorrow.getTime() - now.getTime();
    
    const timeoutId = setTimeout(() => {
      refreshStats();
      
      // Set up daily interval after first midnight refresh
      const intervalId = setInterval(refreshStats, 24 * 60 * 60 * 1000);
      
      return () => clearInterval(intervalId);
    }, msUntilMidnight);

    return () => clearTimeout(timeoutId);
  }, [schedule]);

  const createSchedule = useCallback((
    scheduleData: Omit<RotationSchedule, 'id' | 'createdAt' | 'updatedAt'>
  ): boolean => {
    try {
      // Validate schedule data
      const validationErrors = validateRotationSchedule(scheduleData);
      if (validationErrors.length > 0) {
        setError(validationErrors.join(', '));
        return false;
      }

      const newSchedule: RotationSchedule = {
        ...scheduleData,
        id: `schedule_${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const saveSuccess = saveRotationSchedule(newSchedule);
      if (!saveSuccess) {
        setError('Failed to save rotation schedule');
        return false;
      }

      setSchedule(newSchedule);
      setStats(calculateRotationStats(newSchedule));
      setError(null);
      
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create schedule');
      return false;
    }
  }, []);

  const updateSchedule = useCallback((updates: Partial<RotationSchedule>): boolean => {
    if (!schedule) {
      setError('No schedule to update');
      return false;
    }

    try {
      const updatedSchedule: RotationSchedule = {
        ...schedule,
        ...updates,
        updatedAt: new Date()
      };

      // Validate updated schedule
      const validationErrors = validateRotationSchedule(updatedSchedule);
      if (validationErrors.length > 0) {
        setError(validationErrors.join(', '));
        return false;
      }

      const saveSuccess = saveRotationSchedule(updatedSchedule);
      if (!saveSuccess) {
        setError('Failed to save updated schedule');
        return false;
      }

      setSchedule(updatedSchedule);
      setStats(calculateRotationStats(updatedSchedule));
      setError(null);
      
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update schedule');
      return false;
    }
  }, [schedule]);

  const deleteSchedule = useCallback((): boolean => {
    try {
      // Clear from localStorage by saving null (handled in storage utility)
      const saveSuccess = saveRotationSchedule({} as RotationSchedule);
      
      setSchedule(null);
      setStats(null);
      setError(null);
      
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete schedule');
      return false;
    }
  }, []);

  const refreshStats = useCallback(() => {
    if (!schedule) return;
    
    try {
      const newStats = calculateRotationStats(schedule);
      setStats(newStats);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh stats');
    }
  }, [schedule]);

  const getRotationDaysForRange = useCallback((
    startDate: Date, 
    endDate: Date
  ): RotationDay[] => {
    if (!schedule) return [];
    
    try {
      return generateRotationDays(startDate, endDate, schedule);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate rotation days');
      return [];
    }
  }, [schedule]);

  const getUpcomingRotationPeriods = useCallback((count: number = 6): RotationPeriod[] => {
    if (!schedule) return [];
    
    try {
      return getUpcomingPeriods(schedule, count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get upcoming periods');
      return [];
    }
  }, [schedule]);

  const getCurrentDayInfo = useCallback((): RotationDay | null => {
    if (!schedule) return null;
    
    try {
      return getRotationDayInfo(new Date(), schedule);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get current day info');
      return null;
    }
  }, [schedule]);

  return {
    schedule,
    stats,
    isLoading,
    error,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    refreshStats,
    getRotationDaysForRange,
    getUpcomingRotationPeriods,
    getCurrentDayInfo
  };
}