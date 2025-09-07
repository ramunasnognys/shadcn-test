'use client';

import { useState, useEffect, useCallback } from 'react';
import { AppSettings } from '@/lib/types';
import { saveAppSettings, loadAppSettings } from '@/lib/storage';

interface UseAppSettingsReturn {
  settings: AppSettings;
  isLoading: boolean;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

/**
 * Custom hook for managing application settings
 */
export function useAppSettings(): UseAppSettingsReturn {
  const [settings, setSettings] = useState<AppSettings>({
    darkMode: false,
    notifications: true,
    timeFormat: '24h',
    weekStartsOn: 1,
    language: 'en'
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const savedSettings = loadAppSettings();
      setSettings(savedSettings);
    } catch (error) {
      console.warn('Failed to load app settings:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      saveAppSettings(settings);
    }
  }, [settings, isLoading]);

  const updateSetting = useCallback(<K extends keyof AppSettings>(
    key: K, 
    value: AppSettings[K]
  ) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({
      ...prev,
      ...newSettings
    }));
  }, []);

  const resetSettings = useCallback(() => {
    const defaultSettings: AppSettings = {
      darkMode: false,
      notifications: true,
      timeFormat: '24h',
      weekStartsOn: 1,
      language: 'en'
    };
    
    setSettings(defaultSettings);
  }, []);

  return {
    settings,
    isLoading,
    updateSetting,
    updateSettings,
    resetSettings
  };
}