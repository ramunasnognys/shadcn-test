'use client';

import { motion } from 'framer-motion';
import { 
  Anchor, 
  Home, 
  Calendar,
  Clock,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotationDay } from '@/lib/types';
import { format, isToday, isTomorrow, isYesterday } from 'date-fns';

interface DateDetailsProps {
  selectedDate: Date;
  rotationDay: RotationDay | null;
  onClose?: () => void;
}

export function DateDetails({ selectedDate, rotationDay, onClose }: DateDetailsProps) {
  if (!selectedDate) return null;

  const getDateLabel = (date: Date): string => {
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'EEEE, MMMM dd, yyyy');
  };

  const getStatusInfo = () => {
    if (!rotationDay) {
      return {
        status: 'Unknown',
        description: 'No rotation data available for this date',
        icon: Info,
        color: 'gray',
        bgColor: 'bg-gray-100 dark:bg-gray-800',
        textColor: 'text-gray-600 dark:text-gray-400',
        badgeColor: 'bg-gray-600'
      };
    }

    if (rotationDay.isOnRig) {
      return {
        status: 'On Rig',
        description: 'Working offshore on the rig',
        icon: Anchor,
        color: 'blue',
        bgColor: 'bg-blue-50 dark:bg-blue-900/20',
        textColor: 'text-blue-700 dark:text-blue-300',
        badgeColor: 'bg-blue-600'
      };
    } else {
      return {
        status: 'At Home',
        description: 'Rest period at home',
        icon: Home,
        color: 'green',
        bgColor: 'bg-green-50 dark:bg-green-900/20',
        textColor: 'text-green-700 dark:text-green-300',
        badgeColor: 'bg-green-600'
      };
    }
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={`${statusInfo.bgColor} border-${statusInfo.color}-200`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
              Date Details
            </CardTitle>
            {onClose && (
              <button
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                ×
              </button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Date Information */}
          <div>
            <h3 className="font-semibold text-foreground mb-1">
              {getDateLabel(selectedDate)}
            </h3>
            <p className="text-sm text-muted-foreground">
              {format(selectedDate, 'EEEE, MMMM dd, yyyy')}
            </p>
          </div>

          {/* Status Information */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-background/50">
            <div className={`p-2 rounded-lg ${statusInfo.badgeColor} text-white`}>
              <StatusIcon className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge 
                  className={`${statusInfo.badgeColor} hover:${statusInfo.badgeColor} text-white`}
                >
                  {statusInfo.status}
                </Badge>
                {isToday(selectedDate) && (
                  <Badge variant="outline" className="text-orange-600 border-orange-600">
                    Today
                  </Badge>
                )}
              </div>
              <p className={`text-sm ${statusInfo.textColor}`}>
                {statusInfo.description}
              </p>
            </div>
          </div>

          {/* Rotation Details */}
          {rotationDay && (
            <div className="space-y-3 pt-2 border-t">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Rotation Details
              </h4>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground block">Cycle Number</span>
                  <span className="font-medium">{rotationDay.cycleNumber + 1}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Day in Period</span>
                  <span className="font-medium">{rotationDay.dayNumber}</span>
                </div>
              </div>
            </div>
          )}

          {/* Day of Week Info */}
          <div className="text-xs text-muted-foreground pt-2 border-t">
            <div className="flex items-center justify-between">
              <span>Day of week: {format(selectedDate, 'EEEE')}</span>
              <span>Week {format(selectedDate, 'w')} of {format(selectedDate, 'yyyy')}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}