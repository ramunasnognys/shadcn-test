'use client';

import { motion } from 'framer-motion';
import { 
  Anchor, 
  Home, 
  Calendar,
  ArrowRight,
  Waves,
  Ship
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRotationData } from '@/hooks/useRotationData';
import { RotationSettings } from '@/components/settings';
import { ROTATION_PATTERNS } from '@/lib/types';

export function OnboardingPage() {
  const { createSchedule, isLoading } = useRotationData();

  const handleScheduleCreate = (scheduleData: Parameters<typeof createSchedule>[0]) => {
    createSchedule(scheduleData);
  };

  const features = [
    {
      icon: Calendar,
      title: 'Visual Calendar',
      description: 'See your rotation schedule in a color-coded calendar view'
    },
    {
      icon: Anchor,
      title: 'Track Rotations',
      description: 'Monitor your time on rig vs at home with detailed statistics'
    },
    {
      icon: Home,
      title: 'Plan Ahead',
      description: 'View upcoming rotations and plan your time off'
    }
  ];

  const popularPatterns = ROTATION_PATTERNS.slice(0, 4);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ 
            x: [0, 100, 0],
            y: [0, -50, 0]
          }}
          transition={{ 
            duration: 20, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute top-10 left-10 text-blue-200 dark:text-blue-800"
        >
          <Waves className="h-8 w-8" />
        </motion.div>
        <motion.div
          animate={{ 
            x: [0, -80, 0],
            y: [0, 30, 0],
            rotate: [0, 10, 0]
          }}
          transition={{ 
            duration: 15, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute top-32 right-20 text-green-200 dark:text-green-800"
        >
          <Ship className="h-6 w-6" />
        </motion.div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <motion.div
            whileHover={{ rotate: 15, scale: 1.1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-600 text-white mb-6"
          >
            <Anchor className="h-8 w-8" />
          </motion.div>
          
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-4">
            Welcome to OffshoreMATE
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The ultimate rotation schedule tracker for maritime and offshore workers. 
            Visualize your work cycles, plan ahead, and never lose track of your schedule again.
          </p>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
              >
                <Card className="h-full border-2 border-transparent hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
                  <CardContent className="p-6 text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 mb-4">
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Popular Patterns */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mb-12"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">Popular Rotation Patterns</h2>
            <p className="text-muted-foreground">Choose from common offshore rotation schedules</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {popularPatterns.map((pattern, index) => (
              <motion.div
                key={pattern.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                <Card className="text-center hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <Badge 
                      className="mb-2" 
                      style={{ backgroundColor: pattern.color }}
                    >
                      {pattern.daysOn}/{pattern.daysOff}
                    </Badge>
                    <h4 className="font-medium text-sm">{pattern.name}</h4>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Setup Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">Set Up Your Rotation</h2>
            <p className="text-muted-foreground">
              Configure your rotation pattern to get started tracking your schedule
            </p>
          </div>
          
          <Card className="border-2 border-blue-200 dark:border-blue-800 shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2 text-xl">
                <Calendar className="h-5 w-5 text-blue-600" />
                Create Your Schedule
                <ArrowRight className="h-5 w-5 text-blue-600" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RotationSettings
                schedule={null}
                onSave={handleScheduleCreate}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}