'use client';

import { motion } from 'framer-motion';
import { 
  Settings, 
  Moon, 
  Sun, 
  Bell, 
  Clock,
  Calendar,
  Globe
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { AppSettings } from '@/lib/types';

interface AppSettingsProps {
  settings: AppSettings;
  onSettingChange: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  isLoading?: boolean;
}

export function AppSettingsComponent({ 
  settings, 
  onSettingChange, 
  isLoading 
}: AppSettingsProps) {
  const timeFormatOptions = [
    { value: '12h', label: '12-hour (2:30 PM)' },
    { value: '24h', label: '24-hour (14:30)' }
  ];

  const weekStartOptions = [
    { value: 0, label: 'Sunday' },
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' }
  ];

  const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' },
    { value: 'fr', label: 'Français' },
    { value: 'de', label: 'Deutsch' },
    { value: 'it', label: 'Italiano' },
    { value: 'pt', label: 'Português' }
  ];

  const settingsGroups = [
    {
      title: 'Appearance',
      icon: settings.darkMode ? Moon : Sun,
      settings: [
        {
          key: 'darkMode' as keyof AppSettings,
          label: 'Dark Mode',
          description: 'Switch between light and dark theme',
          type: 'switch',
          value: settings.darkMode,
          icon: settings.darkMode ? Moon : Sun
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      settings: [
        {
          key: 'notifications' as keyof AppSettings,
          label: 'Enable Notifications',
          description: 'Receive notifications about rotation changes',
          type: 'switch',
          value: settings.notifications,
          icon: Bell
        }
      ]
    },
    {
      title: 'Time & Date',
      icon: Clock,
      settings: [
        {
          key: 'timeFormat' as keyof AppSettings,
          label: 'Time Format',
          description: 'Choose how time is displayed',
          type: 'select',
          value: settings.timeFormat,
          options: timeFormatOptions,
          icon: Clock
        },
        {
          key: 'weekStartsOn' as keyof AppSettings,
          label: 'Week Starts On',
          description: 'First day of the week in calendar',
          type: 'select',
          value: settings.weekStartsOn,
          options: weekStartOptions,
          icon: Calendar
        }
      ]
    },
    {
      title: 'Localization',
      icon: Globe,
      settings: [
        {
          key: 'language' as keyof AppSettings,
          label: 'Language',
          description: 'Application language (coming soon)',
          type: 'select',
          value: settings.language,
          options: languageOptions,
          icon: Globe,
          disabled: true
        }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      {settingsGroups.map((group, groupIndex) => {
        const GroupIcon = group.icon;
        
        return (
          <motion.div
            key={group.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: groupIndex * 0.1, duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GroupIcon className="h-5 w-5 text-blue-600" />
                  {group.title}
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {group.settings.map((setting, settingIndex) => {
                  const SettingIcon = setting.icon;
                  
                  return (
                    <div key={setting.key}>
                      {settingIndex > 0 && <Separator />}
                      
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ 
                          delay: groupIndex * 0.1 + settingIndex * 0.05, 
                          duration: 0.3 
                        }}
                        className="flex items-center justify-between py-3"
                      >
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`
                            p-2 rounded-lg
                            ${setting.key === 'darkMode' && settings.darkMode
                              ? 'bg-gray-800 text-gray-100' 
                              : 'bg-muted text-muted-foreground'
                            }
                          `}>
                            <SettingIcon className="h-4 w-4" />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Label className="text-base font-medium">
                                {setting.label}
                              </Label>
                              {'disabled' in setting && setting.disabled && (
                                <Badge variant="secondary" className="text-xs">
                                  Soon
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {setting.description}
                            </p>
                          </div>
                        </div>
                        
                        <div className="ml-4">
                          {setting.type === 'switch' ? (
                            <Switch
                              checked={setting.value as boolean}
                              onCheckedChange={(value) => 
                                onSettingChange(setting.key, value as AppSettings[typeof setting.key])
                              }
                              disabled={isLoading || ('disabled' in setting && setting.disabled)}
                            />
                          ) : setting.type === 'select' ? (
                            <Select
                              value={String(setting.value)}
                              onValueChange={(value) => {
                                const parsedValue = setting.key === 'weekStartsOn' 
                                  ? parseInt(value) 
                                  : value;
                                onSettingChange(setting.key, parsedValue as AppSettings[typeof setting.key]);
                              }}
                              disabled={isLoading || ('disabled' in setting && setting.disabled)}
                            >
                              <SelectTrigger className="w-[180px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {'options' in setting && setting.options?.map((option) => (
                                  <SelectItem 
                                    key={String(option.value)} 
                                    value={String(option.value)}
                                  >
                                    {option.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : null}
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
      
      {/* App Info */}
      <Card className="border-dashed">
        <CardContent className="py-6">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <Settings className="h-5 w-5 text-blue-600" />
              <h3 className="font-medium">OffshoreMATE</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Rotation Schedule Tracker v1.0.0
            </p>
            <p className="text-xs text-muted-foreground">
              Built with ❤️ for offshore workers
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}