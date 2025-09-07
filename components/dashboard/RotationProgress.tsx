'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { RotationStats } from '@/lib/types';
import { Anchor, Home, Clock } from 'lucide-react';

interface RotationProgressProps {
  stats: RotationStats | null;
  isLoading?: boolean;
}

export function RotationProgress({ stats, isLoading }: RotationProgressProps) {
  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/2"></div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-4 bg-muted rounded"></div>
          <div className="h-2 bg-muted rounded"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-muted rounded"></div>
            <div className="h-16 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Set up your rotation to see progress</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const progressPercentage = Math.round(
    ((stats.currentPeriodTotalDays - stats.currentPeriodDaysRemaining) / stats.currentPeriodTotalDays) * 100
  );

  const isOnRig = stats.currentStatus === 'on-rig';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className={`
            p-2 rounded-lg
            ${isOnRig 
              ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30' 
              : 'bg-green-100 text-green-600 dark:bg-green-900/30'
            }
          `}>
            {isOnRig ? <Anchor className="h-4 w-4" /> : <Home className="h-4 w-4" />}
          </div>
          Current Period Progress
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Main Progress Info */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Badge 
                variant="secondary"
                className={`
                  ${isOnRig 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-green-600 hover:bg-green-700 text-white'
                  }
                `}
              >
                {isOnRig ? 'On Rig' : 'At Home'}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground">
              {stats.currentPeriodTotalDays - stats.currentPeriodDaysRemaining + 1} of {stats.currentPeriodTotalDays} days
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <Progress 
              value={progressPercentage} 
              className={`h-3 ${isOnRig ? '[&>div]:bg-blue-600' : '[&>div]:bg-green-600'}`}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Day 1</span>
              <span className="font-medium">
                {progressPercentage}% complete
              </span>
              <span>Day {stats.currentPeriodTotalDays}</span>
            </div>
          </div>
        </div>

        {/* Days Remaining */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 rounded-lg bg-muted/50">
            <div className="text-2xl font-bold text-foreground">
              {stats.currentPeriodDaysRemaining}
            </div>
            <div className="text-sm text-muted-foreground">
              Days Remaining
            </div>
          </div>

          <div className="text-center p-4 rounded-lg bg-muted/50">
            <div className={`
              text-2xl font-bold
              ${stats.daysUntilNextChange <= 1 ? 'text-orange-600' : 'text-foreground'}
            `}>
              {stats.daysUntilNextChange}
            </div>
            <div className="text-sm text-muted-foreground">
              Until Change
            </div>
          </div>
        </div>

        {/* Next Period Info */}
        {stats.daysUntilNextChange <= 7 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`
              p-4 rounded-lg border-l-4
              ${stats.nextPeriodType === 'rig' 
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                : 'border-green-500 bg-green-50 dark:bg-green-900/20'
              }
            `}
          >
            <div className="flex items-center gap-2 mb-2">
              {stats.nextPeriodType === 'rig' 
                ? <Anchor className="h-4 w-4 text-blue-600" /> 
                : <Home className="h-4 w-4 text-green-600" />
              }
              <span className="font-medium text-sm">
                Next: {stats.nextPeriodType === 'rig' ? 'Rig Rotation' : 'Home Time'}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              Starts {stats.nextPeriodStartDate.toLocaleDateString('en-US', { 
                weekday: 'long',
                month: 'short', 
                day: 'numeric' 
              })}
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}