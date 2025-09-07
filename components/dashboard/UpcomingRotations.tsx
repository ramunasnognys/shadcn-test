'use client';

import { motion } from 'framer-motion';
import { 
  Anchor, 
  Home, 
  Calendar,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotationPeriod } from '@/lib/types';
import { format, isWithinInterval, addDays } from 'date-fns';

interface UpcomingRotationsProps {
  upcomingPeriods: RotationPeriod[];
  isLoading?: boolean;
}

export function UpcomingRotations({ upcomingPeriods, isLoading }: UpcomingRotationsProps) {
  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-10 w-10 bg-muted rounded-lg"></div>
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

  if (!upcomingPeriods.length) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center text-muted-foreground">
            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No upcoming rotations</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const displayPeriods = upcomingPeriods.slice(0, 5); // Show max 5 periods

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          Upcoming Rotations
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          {displayPeriods.map((period, index) => {
            const isOnRig = period.isOnRig;
            const startDate = period.startDate;
            const endDate = period.endDate;
            
            // Check if this period is starting soon (within next 7 days)
            const isStartingSoon = isWithinInterval(startDate, {
              start: new Date(),
              end: addDays(new Date(), 7)
            });

            return (
              <motion.div
                key={period.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                className={`
                  flex items-center gap-3 p-3 rounded-lg border transition-colors hover:bg-muted/50
                  ${isStartingSoon ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/20' : ''}
                `}
              >
                {/* Period Icon */}
                <div className={`
                  p-2 rounded-lg flex-shrink-0
                  ${isOnRig 
                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30' 
                    : 'bg-green-100 text-green-600 dark:bg-green-900/30'
                  }
                `}>
                  {isOnRig ? <Anchor className="h-4 w-4" /> : <Home className="h-4 w-4" />}
                </div>

                {/* Period Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge 
                      variant="secondary"
                      className={`
                        text-xs
                        ${isOnRig 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'bg-green-600 hover:bg-green-700 text-white'
                        }
                      `}
                    >
                      {isOnRig ? 'Rig' : 'Home'}
                    </Badge>
                    <span className="text-sm font-medium text-foreground">
                      {period.dayCount} day{period.dayCount === 1 ? '' : 's'}
                    </span>
                    {isStartingSoon && (
                      <Badge variant="outline" className="text-xs text-amber-600 border-amber-600">
                        Soon
                      </Badge>
                    )}
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    {format(startDate, 'MMM dd')} - {format(endDate, 'MMM dd, yyyy')}
                  </div>
                </div>

                {/* Chevron */}
                <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              </motion.div>
            );
          })}
        </div>

        {upcomingPeriods.length > 5 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              +{upcomingPeriods.length - 5} more periods
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}