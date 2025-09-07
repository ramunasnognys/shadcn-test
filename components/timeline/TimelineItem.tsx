'use client';

import { motion } from 'framer-motion';
import { 
  Anchor, 
  Home, 
  Calendar,
  Clock,
  TrendingUp
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { RotationPeriod } from '@/lib/types';
import { format, differenceInDays, isWithinInterval } from 'date-fns';

interface TimelineItemProps {
  period: RotationPeriod;
  index: number;
  showProgress?: boolean;
  isCompact?: boolean;
}

export function TimelineItem({ 
  period, 
  index, 
  showProgress = true, 
  isCompact = false 
}: TimelineItemProps) {
  const today = new Date();
  const isOnRig = period.isOnRig;
  const isPast = period.endDate < today;
  const isCurrent = isWithinInterval(today, { 
    start: period.startDate, 
    end: period.endDate 
  });
  const isUpcoming = period.startDate > today;

  // Calculate progress for current period
  let progressPercentage = 0;
  if (isCurrent && showProgress) {
    const totalDays = differenceInDays(period.endDate, period.startDate) + 1;
    const daysPassed = differenceInDays(today, period.startDate) + 1;
    progressPercentage = Math.min((daysPassed / totalDays) * 100, 100);
  }

  const getStatusColor = () => {
    if (isCurrent) return 'orange';
    if (isPast) return 'gray';
    return isOnRig ? 'blue' : 'green';
  };

  const statusColor = getStatusColor();

  const statusStyles = {
    orange: {
      dot: 'border-orange-500 bg-orange-100 dark:bg-orange-900/30',
      card: 'border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-900/10',
      badge: 'text-orange-600 border-orange-600',
      progress: 'bg-orange-600'
    },
    blue: {
      dot: 'border-blue-500 bg-blue-100 dark:bg-blue-900/30',
      card: 'border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-900/10',
      badge: 'bg-blue-600 hover:bg-blue-700 text-white',
      progress: 'bg-blue-600'
    },
    green: {
      dot: 'border-green-500 bg-green-100 dark:bg-green-900/30',
      card: 'border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10',
      badge: 'bg-green-600 hover:bg-green-700 text-white',
      progress: 'bg-green-600'
    },
    gray: {
      dot: 'border-muted-foreground bg-muted',
      card: 'border-muted bg-muted/30',
      badge: 'text-muted-foreground border-muted-foreground',
      progress: 'bg-muted-foreground'
    }
  };

  const styles = statusStyles[statusColor];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className="relative flex items-start gap-4"
    >
      {/* Timeline Dot */}
      <div className="relative z-10">
        <motion.div
          whileHover={{ scale: 1.1 }}
          className={`
            w-8 h-8 rounded-full border-2 flex items-center justify-center
            ${styles.dot}
          `}
        >
          {isCurrent ? (
            <div className={`w-3 h-3 rounded-full ${styles.progress} animate-pulse`}></div>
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
          whileHover={{ scale: isCompact ? 1 : 1.02 }}
          className={`
            p-${isCompact ? '3' : '4'} rounded-lg border transition-all
            ${styles.card}
          `}
        >
          {/* Header */}
          <div className={`flex items-center justify-between mb-${isCompact ? '2' : '3'}`}>
            <div className="flex items-center gap-2">
              <Badge 
                className={styles.badge}
                variant={statusColor === 'orange' || statusColor === 'gray' ? 'outline' : 'default'}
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
            
            <span className={`text-${isCompact ? 'xs' : 'sm'} text-muted-foreground`}>
              {period.dayCount} day{period.dayCount === 1 ? '' : 's'}
            </span>
          </div>

          {/* Dates and Details */}
          <div className={`space-y-${isCompact ? '1' : '2'}`}>
            <div className={`flex items-center gap-2 text-${isCompact ? 'xs' : 'sm'}`}>
              <Calendar className="h-3 w-3" />
              <span>
                {format(period.startDate, 'MMM dd')} - {format(period.endDate, 'MMM dd, yyyy')}
              </span>
            </div>
            
            {!isCompact && (
              <div className="text-xs text-muted-foreground ml-5 flex items-center gap-2">
                <TrendingUp className="h-3 w-3" />
                <span>Cycle {period.cycleNumber + 1}</span>
              </div>
            )}
          </div>

          {/* Progress Bar for Current Period */}
          {isCurrent && showProgress && (
            <div className="space-y-2 mt-3">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Progress
                </span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-2 rounded-full ${styles.progress}`}
                />
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}