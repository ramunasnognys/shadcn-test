// Core types for OffshoreMATE rotation scheduling

export interface RotationPattern {
  id: string;
  name: string;
  daysOn: number;
  daysOff: number;
  description: string;
  color: string; // Color for visualization
}

export interface RotationSchedule {
  id: string;
  pattern: RotationPattern;
  startDate: Date;
  isCurrentlyOnRig: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RotationDay {
  date: Date;
  isOnRig: boolean;
  dayNumber: number; // Day within current rotation cycle (1-based)
  cycleNumber: number; // Which rotation cycle this belongs to
  isToday: boolean;
}

export interface RotationPeriod {
  id: string;
  startDate: Date;
  endDate: Date;
  isOnRig: boolean;
  dayCount: number;
  cycleNumber: number;
}

export interface RotationStats {
  daysUntilNextChange: number;
  currentPeriodDaysRemaining: number;
  currentPeriodTotalDays: number;
  nextPeriodType: 'rig' | 'home';
  nextPeriodStartDate: Date;
  totalCyclesCompleted: number;
  currentStatus: 'on-rig' | 'at-home';
}

export interface AppSettings {
  darkMode: boolean;
  notifications: boolean;
  timeFormat: '12h' | '24h';
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday, 1 = Monday, etc.
  language: string;
}

export interface ExportData {
  version: string;
  exportDate: Date;
  schedule: RotationSchedule;
  settings: AppSettings;
}

// Predefined rotation patterns
export const ROTATION_PATTERNS: RotationPattern[] = [
  {
    id: '14-14',
    name: '14/14 Rotation',
    daysOn: 14,
    daysOff: 14,
    description: '14 days on rig, 14 days at home',
    color: '#1e40af'
  },
  {
    id: '14-21',
    name: '14/21 Rotation',
    daysOn: 14,
    daysOff: 21,
    description: '14 days on rig, 21 days at home',
    color: '#0d9488'
  },
  {
    id: '21-21',
    name: '21/21 Rotation',
    daysOn: 21,
    daysOff: 21,
    description: '21 days on rig, 21 days at home',
    color: '#7c3aed'
  },
  {
    id: '28-28',
    name: '28/28 Rotation',
    daysOn: 28,
    daysOff: 28,
    description: '28 days on rig, 28 days at home',
    color: '#dc2626'
  },
  {
    id: '7-7',
    name: '7/7 Rotation',
    daysOn: 7,
    daysOff: 7,
    description: '7 days on rig, 7 days at home',
    color: '#059669'
  },
  {
    id: 'custom',
    name: 'Custom Rotation',
    daysOn: 0,
    daysOff: 0,
    description: 'Custom rotation pattern',
    color: '#6b7280'
  }
];

// Navigation types
export type NavigationTab = 'dashboard' | 'calendar' | 'timeline' | 'settings';

// Calendar view types
export type CalendarView = 'month' | 'week' | 'list';

// Theme colors for offshore/nautical theme
export const THEME_COLORS = {
  primary: '#1e40af', // Deep ocean blue
  secondary: '#475569', // Slate gray
  accent: '#0d9488', // Teal
  onRig: '#1e3a8a', // Dark blue
  atHome: '#059669', // Green
  warning: '#d97706', // Amber
  background: '#f8fafc', // Light gray
  card: '#ffffff', // White
  border: '#e2e8f0', // Light gray border
  text: {
    primary: '#0f172a', // Dark slate
    secondary: '#64748b', // Slate gray
    muted: '#94a3b8' // Light slate
  }
} as const;