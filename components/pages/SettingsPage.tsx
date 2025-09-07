'use client';

import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRotationData } from '@/hooks/useRotationData';
import { useAppSettings } from '@/hooks/useAppSettings';
import { 
  RotationSettings, 
  DataManagement, 
  AppSettingsComponent 
} from '@/components/settings';

export function SettingsPage() {
  const { 
    schedule, 
    createSchedule, 
    updateSchedule, 
    isLoading: rotationLoading 
  } = useRotationData();
  
  const { 
    settings, 
    updateSetting, 
    isLoading: settingsLoading 
  } = useAppSettings();

  const handleScheduleSave = (scheduleData: Parameters<typeof createSchedule>[0]) => {
    createSchedule(scheduleData);
  };

  const handleScheduleUpdate = (updates: Parameters<typeof updateSchedule>[0]) => {
    if (updateSchedule) {
      updateSchedule(updates);
    }
  };

  const handleDataChange = () => {
    // This will trigger a re-render of components that depend on the data
    window.location.reload();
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
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your rotation schedule, manage data, and customize your experience.
        </p>
      </motion.div>

      {/* Settings Tabs */}
      <Tabs defaultValue="rotation" className="space-y-6">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3">
          <TabsTrigger value="rotation">Rotation Setup</TabsTrigger>
          <TabsTrigger value="preferences">App Preferences</TabsTrigger>
          <TabsTrigger value="data">Data Management</TabsTrigger>
        </TabsList>

        <TabsContent value="rotation" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <RotationSettings
              schedule={schedule}
              onSave={handleScheduleSave}
              onUpdate={handleScheduleUpdate}
              isLoading={rotationLoading}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AppSettingsComponent
              settings={settings}
              onSettingChange={updateSetting}
              isLoading={settingsLoading}
            />
          </motion.div>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <DataManagement onDataChange={handleDataChange} />
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}