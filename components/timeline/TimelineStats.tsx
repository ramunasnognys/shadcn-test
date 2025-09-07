'use client';

import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Calendar,
  Clock,
  Target,
  BarChart3,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RotationPeriod, RotationStats } from '@/lib/types';
import { differenceInDays, subDays, format } from 'date-fns';

interface TimelineStatsProps {
  periods: RotationPeriod[];
  stats: RotationStats | null;
  isLoading?: boolean;
}

export function TimelineStats({ periods, stats, isLoading }: TimelineStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-8 bg-muted rounded w-1/2"></div>
                <div className="h-3 bg-muted rounded w-full"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!periods.length || !stats) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center text-muted-foreground">
            <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Timeline statistics will appear here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate timeline statistics
  const today = new Date();
  const pastPeriods = periods.filter(p => p.endDate < today);
  const futurePeriods = periods.filter(p => p.startDate > today);
  
  const totalDaysTracked = periods.reduce((sum, p) => sum + p.dayCount, 0);
  const rigDays = periods.filter(p => p.isOnRig).reduce((sum, p) => sum + p.dayCount, 0);
  const homeDays = periods.filter(p => !p.isOnRig).reduce((sum, p) => sum + p.dayCount, 0);
  
  const rigPercentage = totalDaysTracked > 0 ? (rigDays / totalDaysTracked) * 100 : 0;
  const homePercentage = totalDaysTracked > 0 ? (homeDays / totalDaysTracked) * 100 : 0;

  // Calculate average period lengths
  const rigPeriods = periods.filter(p => p.isOnRig);
  const homePeriods = periods.filter(p => !p.isOnRig);
  const avgRigPeriod = rigPeriods.length > 0 ? rigDays / rigPeriods.length : 0;
  const avgHomePeriod = homePeriods.length > 0 ? homeDays / homePeriods.length : 0;

  const statisticsCards = [
    {
      title: 'Total Periods',
      value: periods.length.toString(),
      icon: Activity,
      description: `${pastPeriods.length} completed, ${futurePeriods.length} upcoming`,
      color: 'blue'
    },
    {
      title: 'Days Tracked',
      value: totalDaysTracked.toString(),
      icon: Calendar,
      description: `${rigDays} rig, ${homeDays} home`,
      color: 'green'
    },
    {
      title: 'Work/Rest Ratio',
      value: `${Math.round(rigPercentage)}/${Math.round(homePercentage)}`,
      icon: Target,
      description: 'Percentage split',
      color: 'purple'
    },
    {
      title: 'Cycles Completed',
      value: stats.totalCyclesCompleted.toString(),
      icon: TrendingUp,
      description: 'Full rotation cycles',
      color: 'orange'
    }
  ];

  const detailedStats = [
    {
      label: 'Average Rig Period',
      value: avgRigPeriod > 0 ? `${Math.round(avgRigPeriod)} days` : 'N/A'
    },
    {
      label: 'Average Home Period',
      value: avgHomePeriod > 0 ? `${Math.round(avgHomePeriod)} days` : 'N/A'
    },
    {
      label: 'Total Rig Days',
      value: `${rigDays} days (${Math.round(rigPercentage)}%)`
    },
    {
      label: 'Total Home Days',
      value: `${homeDays} days (${Math.round(homePercentage)}%)`
    },
    {
      label: 'Current Status',
      value: stats.currentStatus === 'on-rig' ? 'On Rig' : 'At Home'
    },
    {
      label: 'Days Until Change',
      value: `${stats.daysUntilNextChange} days`
    }
  ];

  return (
    <div className="space-y-6">
      {/* Main Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statisticsCards.map((stat, index) => {
          const IconComponent = stat.icon;
          
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
            >
              <Card className="relative overflow-hidden hover:shadow-md transition-shadow">
                {/* Background Gradient */}
                <div className={`
                  absolute top-0 right-0 w-24 h-24 opacity-5 transform rotate-12 translate-x-6 -translate-y-6
                  ${stat.color === 'blue' ? 'bg-blue-600' : 
                    stat.color === 'green' ? 'bg-green-600' : 
                    stat.color === 'purple' ? 'bg-purple-600' : 
                    'bg-orange-600'
                  }
                `} />
                
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`
                    p-2 rounded-lg
                    ${stat.color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30' : 
                      stat.color === 'green' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : 
                      stat.color === 'purple' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30' : 
                      'bg-orange-100 text-orange-600 dark:bg-orange-900/30'
                    }
                  `}>
                    <IconComponent className="h-4 w-4" />
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-1">
                    <div className={`
                      text-2xl font-bold
                      ${stat.color === 'blue' ? 'text-blue-600' : 
                        stat.color === 'green' ? 'text-green-600' : 
                        stat.color === 'purple' ? 'text-purple-600' : 
                        'text-orange-600'
                      }
                    `}>
                      {stat.value}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {stat.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Detailed Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Detailed Timeline Statistics
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {detailedStats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, x: index % 2 === 0 ? -10 : 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className="flex items-center justify-between py-2 border-b last:border-b-0"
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
    </div>
  );
}