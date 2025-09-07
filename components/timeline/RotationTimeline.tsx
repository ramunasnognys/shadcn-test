'use client';

import { motion } from 'framer-motion';
import { 
  Anchor, 
  Home, 
  Calendar,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RotationPeriod } from '@/lib/types';
import { format, differenceInDays, isWithinInterval, addDays } from 'date-fns';

interface RotationTimelineProps {
  periods: RotationPeriod[];
  isLoading?: boolean;
  showPastPeriods?: boolean;
  maxPeriods?: number;
}

export function RotationTimeline({ 
  periods, 
  isLoading, 
  showPastPeriods = true,
  maxPeriods = 10 
}: RotationTimelineProps) {
  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-4 h-4 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!periods.length) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No rotation periods to display</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const today = new Date();
  const filteredPeriods = showPastPeriods 
    ? periods.slice(0, maxPeriods)
    : periods.filter(period => period.endDate >= today).slice(0, maxPeriods);

  const getCurrentPeriod = () => {
    return periods.find(period => 
      isWithinInterval(today, { start: period.startDate, end: period.endDate })
    );
  };

  const currentPeriod = getCurrentPeriod();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-600" />
          Rotation Timeline
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border"></div>

          <div className="space-y-8">
            {filteredPeriods.map((period, index) => {
              const isOnRig = period.isOnRig;
              const isPast = period.endDate < today;
              const isCurrent = currentPeriod?.id === period.id;
              const isUpcoming = period.startDate > today;
              
              // Calculate progress for current period
              let progressPercentage = 0;
              if (isCurrent) {
                const totalDays = differenceInDays(period.endDate, period.startDate) + 1;
                const daysPassed = differenceInDays(today, period.startDate) + 1;
                progressPercentage = Math.min((daysPassed / totalDays) * 100, 100);
              }

              return (
                <motion.div
                  key={period.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  className="relative flex items-start gap-4"
                >
                  {/* Timeline Dot */}
                  <div className="relative z-10">
                    <motion.div
                      whileHover={{ scale: 1.2 }}
                      className={`
                        w-8 h-8 rounded-full border-2 flex items-center justify-center
                        ${isCurrent 
                          ? 'border-orange-500 bg-orange-100 dark:bg-orange-900/30' 
                          : isPast 
                          ? 'border-muted-foreground bg-muted' 
                          : isOnRig 
                          ? 'border-blue-500 bg-blue-100 dark:bg-blue-900/30' 
                          : 'border-green-500 bg-green-100 dark:bg-green-900/30'
                        }
                      `}
                    >
                      {isCurrent ? (
                        <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse"></div>
                      ) : isOnRig ? (
                        <Anchor className="h-4 w-4 text-blue-600" />
                      ) : (
                        <Home className="h-4 w-4 text-green-600" />
                      )}
                    </motion.div>

                    {/* Current Period Pulse Effect */}
                    {isCurrent && (
                      <motion.div
                        animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 rounded-full border-2 border-orange-500"
                      />
                    )}
                  </div>

                  {/* Period Content */}
                  <div className="flex-1 min-w-0">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className={`
                        p-4 rounded-lg border transition-all
                        ${isCurrent 
                          ? 'border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-900/10' 
                          : isPast 
                          ? 'border-muted bg-muted/30' 
                          : isOnRig 
                          ? 'border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-900/10' 
                          : 'border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10'
                        }
                      `}
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Badge 
                            className={`
                              ${isOnRig 
                                ? 'bg-blue-600 hover:bg-blue-700' 
                                : 'bg-green-600 hover:bg-green-700'
                              } text-white
                            `}
                          >
                            {isOnRig ? 'Rig' : 'Home'}
                          </Badge>
                          
                          {isCurrent && (
                            <Badge variant="outline" className="text-orange-600 border-orange-600">
                              Current
                            </Badge>
                          )}
                          
                          {isPast && (
                            <Badge variant="outline" className="text-muted-foreground border-muted-foreground">
                              Completed
                            </Badge>
                          )}
                          
                          {isUpcoming && (
                            <Badge variant="outline" className="text-blue-600 border-blue-600">
                              Upcoming
                            </Badge>
                          )}
                        </div>
                        
                        <span className="text-sm text-muted-foreground">
                          {period.dayCount} day{period.dayCount === 1 ? '' : 's'}
                        </span>
                      </div>

                      {/* Dates */}
                      <div className="space-y-1 mb-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {format(period.startDate, 'MMM dd')} - {format(period.endDate, 'MMM dd, yyyy')}
                          </span>
                        </div>
                        
                        <div className="text-xs text-muted-foreground ml-5">
                          Cycle {period.cycleNumber + 1}
                        </div>
                      </div>

                      {/* Progress Bar for Current Period */}
                      {isCurrent && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Progress</span>
                            <span>{Math.round(progressPercentage)}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${progressPercentage}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className={`
                                h-2 rounded-full
                                ${isOnRig ? 'bg-blue-600' : 'bg-green-600'}
                              `}
                            />
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Show More Button */}
          {periods.length > maxPeriods && (
            <div className="mt-6 text-center">
              <Button variant="outline" size="sm">
                Show More Periods
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}