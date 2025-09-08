import { RotationSchedule, AppSettings, ExportData } from './types';

// Storage keys
const STORAGE_KEYS = {
  ROTATION_SCHEDULE: 'offshoremate_rotation_schedule',
  APP_SETTINGS: 'offshoremate_app_settings',
  BACKUP_PREFIX: 'offshoremate_backup_'
} as const;

// Default settings
const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  notifications: true,
  timeFormat: '24h',
  weekStartsOn: 1, // Monday
  language: 'en'
};

/**
 * Generic localStorage wrapper with error handling
 */
function safeStorageOperation<T>(
  operation: () => T,
  fallback: T
): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    return operation();
  } catch (error) {
    console.warn('LocalStorage operation failed:', error);
    return fallback;
  }
}

/**
 * Serialize date objects for storage
 */
function serializeForStorage(obj: unknown): string {
  return JSON.stringify(obj, (key, value) => {
    if (value instanceof Date) {
      return { __type: 'Date', value: value.toISOString() };
    }
    return value;
  });
}

/**
 * Deserialize date objects from storage
 */
function deserializeFromStorage(json: string): unknown {
  return JSON.parse(json, (key, value) => {
    if (value && typeof value === 'object' && value.__type === 'Date') {
      return new Date(value.value);
    }
    return value;
  });
}

/**
 * Save rotation schedule to localStorage
 */
export function saveRotationSchedule(schedule: RotationSchedule): boolean {
  return safeStorageOperation(() => {
    const serialized = serializeForStorage(schedule);
    localStorage.setItem(STORAGE_KEYS.ROTATION_SCHEDULE, serialized);
    return true;
  }, false);
}

/**
 * Load rotation schedule from localStorage
 */
export function loadRotationSchedule(): RotationSchedule | null {
  return safeStorageOperation(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.ROTATION_SCHEDULE);
    if (!stored) return null;
    
    return deserializeFromStorage(stored) as RotationSchedule;
  }, null);
}

/**
 * Save app settings to localStorage
 */
export function saveAppSettings(settings: AppSettings): boolean {
  return safeStorageOperation(() => {
    const serialized = serializeForStorage(settings);
    localStorage.setItem(STORAGE_KEYS.APP_SETTINGS, serialized);
    return true;
  }, false);
}

/**
 * Load app settings from localStorage
 */
export function loadAppSettings(): AppSettings {
  return safeStorageOperation(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
    if (!stored) return DEFAULT_SETTINGS;
    
    const settings = deserializeFromStorage(stored) as AppSettings;
    // Merge with defaults to handle new settings added in updates
    return { ...DEFAULT_SETTINGS, ...settings };
  }, DEFAULT_SETTINGS);
}

/**
 * Clear all stored data
 */
export function clearAllData(): boolean {
  return safeStorageOperation(() => {
    localStorage.removeItem(STORAGE_KEYS.ROTATION_SCHEDULE);
    localStorage.removeItem(STORAGE_KEYS.APP_SETTINGS);
    
    // Also clear any backups
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_KEYS.BACKUP_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    return true;
  }, false);
}

/**
 * Create a backup of current data
 */
export function createBackup(name?: string): boolean {
  return safeStorageOperation(() => {
    const schedule = loadRotationSchedule();
    const settings = loadAppSettings();
    
    if (!schedule) {
      throw new Error('No rotation schedule to backup');
    }
    
    const backupData: ExportData = {
      version: '1.0.0',
      exportDate: new Date(),
      schedule,
      settings
    };
    
    const backupName = name || `backup_${new Date().toISOString().split('T')[0]}`;
    const backupKey = `${STORAGE_KEYS.BACKUP_PREFIX}${backupName}`;
    
    const serialized = serializeForStorage(backupData);
    localStorage.setItem(backupKey, serialized);
    
    return true;
  }, false);
}

/**
 * List all available backups
 */
export function listBackups(): { key: string; name: string; date: Date }[] {
  return safeStorageOperation(() => {
    const backups: { key: string; name: string; date: Date }[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_KEYS.BACKUP_PREFIX)) {
        try {
          const stored = localStorage.getItem(key);
          if (stored) {
            const data = deserializeFromStorage(stored) as ExportData;
            const name = key.replace(STORAGE_KEYS.BACKUP_PREFIX, '');
            backups.push({
              key,
              name,
              date: data.exportDate
            });
          }
        } catch (error) {
          console.warn(`Failed to parse backup ${key}:`, error);
        }
      }
    }
    
    // Sort by date, newest first
    return backups.sort((a, b) => b.date.getTime() - a.date.getTime());
  }, []);
}

/**
 * Restore from a backup
 */
export function restoreFromBackup(backupKey: string): boolean {
  return safeStorageOperation(() => {
    const stored = localStorage.getItem(backupKey);
    if (!stored) {
      throw new Error('Backup not found');
    }
    
    const backupData = deserializeFromStorage(stored) as ExportData;
    
    // Validate backup data structure
    if (!backupData.schedule || !backupData.settings) {
      throw new Error('Invalid backup data structure');
    }
    
    // Restore the data
    saveRotationSchedule(backupData.schedule);
    saveAppSettings(backupData.settings);
    
    return true;
  }, false);
}

/**
 * Delete a backup
 */
export function deleteBackup(backupKey: string): boolean {
  return safeStorageOperation(() => {
    localStorage.removeItem(backupKey);
    return true;
  }, false);
}

/**
 * Export data as JSON string for external backup
 */
export function exportData(): string | null {
  return safeStorageOperation(() => {
    const schedule = loadRotationSchedule();
    const settings = loadAppSettings();
    
    if (!schedule) {
      throw new Error('No rotation schedule to export');
    }
    
    const exportData: ExportData = {
      version: '1.0.0',
      exportDate: new Date(),
      schedule,
      settings
    };
    
    return serializeForStorage(exportData);
  }, null);
}

/**
 * Import data from JSON string
 */
export function importData(jsonData: string): { success: boolean; error?: string } {
  return safeStorageOperation(() => {
    try {
      const importData = deserializeFromStorage(jsonData) as ExportData;
      
      // Validate import data structure
      if (!importData.schedule || !importData.settings || !importData.version) {
        return { success: false, error: 'Invalid import data structure' };
      }
      
      // Version compatibility check (future-proofing)
      if (importData.version !== '1.0.0') {
        console.warn(`Importing data from version ${importData.version}, current version is 1.0.0`);
      }
      
      // Restore the data
      const scheduleSuccess = saveRotationSchedule(importData.schedule);
      const settingsSuccess = saveAppSettings(importData.settings);
      
      if (!scheduleSuccess || !settingsSuccess) {
        return { success: false, error: 'Failed to save imported data' };
      }
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown import error' 
      };
    }
  }, { success: false, error: 'Storage operation failed' });
}

/**
 * Get storage usage information
 */
export function getStorageInfo(): {
  hasData: boolean;
  scheduleExists: boolean;
  settingsExists: boolean;
  backupCount: number;
  estimatedSize: number; // in characters
} {
  return safeStorageOperation(() => {
    const schedule = localStorage.getItem(STORAGE_KEYS.ROTATION_SCHEDULE);
    const settings = localStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
    const backups = listBackups();
    
    let totalSize = 0;
    totalSize += schedule?.length || 0;
    totalSize += settings?.length || 0;
    
    // Add backup sizes
    backups.forEach(backup => {
      const backupData = localStorage.getItem(backup.key);
      totalSize += backupData?.length || 0;
    });
    
    return {
      hasData: !!(schedule || settings || backups.length > 0),
      scheduleExists: !!schedule,
      settingsExists: !!settings,
      backupCount: backups.length,
      estimatedSize: totalSize
    };
  }, {
    hasData: false,
    scheduleExists: false,
    settingsExists: false,
    backupCount: 0,
    estimatedSize: 0
  });
}

/**
 * Check if localStorage is available
 */
export function isStorageAvailable(): boolean {
  return safeStorageOperation(() => {
    const test = 'test';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  }, false);
}