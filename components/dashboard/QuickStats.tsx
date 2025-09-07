'use client';

import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Calendar,
  Target,
  BarChart3,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RotationStats, RotationSchedule } from '@/lib/types';
import { calculateRotationEfficiency } from '@/lib/rotationCalculations';
import { format, differenceInDays } from 'date-fns';

interface QuickStatsProps {
  stats: RotationStats | null;
  schedule: RotationSchedule | null;
  isLoading?: boolean;
}

export function QuickStats({ stats, schedule, isLoading }: QuickStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-5 bg-muted rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="flex justify-between">
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                    <div className="h-4 bg-muted rounded w-1/4"></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats || !schedule) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center text-muted-foreground">
            <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Statistics will appear here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const efficiency = calculateRotationEfficiency(schedule.pattern);
  const scheduleAge = differenceInDays(new Date(), schedule.createdAt);
  
  const statisticsData = [
    {
      title: 'Rotation Efficiency',
      icon: Target,
      stats: [
        { label: 'Work Percentage', value: `${efficiency.workPercentage}%` },
        { label: 'Home Percentage', value: `${efficiency.homePercentage}%` },
        { label: 'Cycle Duration', value: `${efficiency.cycleDuration} days` }
      ]
    },
    {
      title: 'Schedule Overview',
      icon: Calendar,
      stats: [
        { label: 'Pattern', value: schedule.pattern.name },
        { label: 'Started', value: format(schedule.startDate, 'MMM dd, yyyy') },
        { label: 'Total Cycles', value: stats.totalCyclesCompleted.toString() }
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {statisticsData.map((section, sectionIndex) => {
        const IconComponent = section.icon;
        
        return (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, x: sectionIndex === 0 ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: sectionIndex * 0.1, duration: 0.3 }}
          >
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30">
                    <IconComponent className="h-4 w-4" />
                  </div>
                  {section.title}
                </CardTitle>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  {section.stats.map((stat, statIndex) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ 
                        delay: sectionIndex * 0.1 + statIndex * 0.05, 
                        duration: 0.2 
                      }}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-sm text-muted-foreground">
                        {stat.label}
                      </span>
                      <span className="font-semibold text-foreground">
                        {stat.value}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}