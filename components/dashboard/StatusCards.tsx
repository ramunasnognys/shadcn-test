'use client';

import { motion } from 'framer-motion';
import { 
  Anchor, 
  Home, 
  Calendar, 
  Clock, 
  TrendingUp,
  MapPin
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotationStats } from '@/lib/types';
import { format, addDays } from 'date-fns';

interface StatusCardsProps {
  stats: RotationStats | null;
  isLoading?: boolean;
}

export function StatusCards({ stats, isLoading }: StatusCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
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

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-dashed">
          <CardContent className="flex items-center justify-center h-32">
            <div className="text-center text-muted-foreground">
              <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No rotation schedule set</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusCards = [
    {
      title: 'Current Status',
      value: stats.currentStatus === 'on-rig' ? 'On Rig' : 'At Home',
      icon: stats.currentStatus === 'on-rig' ? Anchor : Home,
      description: `${stats.currentPeriodDaysRemaining} of ${stats.currentPeriodTotalDays} days remaining`,
      color: stats.currentStatus === 'on-rig' ? 'blue' : 'green',
      badge: true
    },
    {
      title: 'Days Until Change',
      value: stats.daysUntilNextChange.toString(),
      icon: Clock,
      description: stats.daysUntilNextChange === 0 
        ? 'Change today!' 
        : stats.daysUntilNextChange === 1 
        ? 'Change tomorrow' 
        : 'Days remaining',
      color: stats.daysUntilNextChange <= 1 ? 'red' : 'blue'
    },
    {
      title: 'Next Period',
      value: stats.nextPeriodType === 'rig' ? 'Rig' : 'Home',
      icon: stats.nextPeriodType === 'rig' ? Anchor : Home,
      description: `Starts ${format(stats.nextPeriodStartDate, 'MMM dd')}`,
      color: stats.nextPeriodType === 'rig' ? 'blue' : 'green'
    },
    {
      title: 'Cycles Completed',
      value: stats.totalCyclesCompleted.toString(),
      icon: TrendingUp,
      description: 'Total rotations',
      color: 'purple'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statusCards.map((card, index) => {
        const IconComponent = card.icon;
        
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
          >
            <Card className="relative overflow-hidden hover:shadow-md transition-shadow">
              {/* Gradient Background */}
              <div className={`
                absolute top-0 right-0 w-24 h-24 opacity-5 transform rotate-12 translate-x-6 -translate-y-6
                ${card.color === 'blue' ? 'bg-blue-600' : 
                  card.color === 'green' ? 'bg-green-600' : 
                  card.color === 'red' ? 'bg-red-600' : 
                  'bg-purple-600'
                }
              `} />
              
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <div className={`
                  p-2 rounded-lg
                  ${card.color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30' : 
                    card.color === 'green' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : 
                    card.color === 'red' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 
                    'bg-purple-100 text-purple-600 dark:bg-purple-900/30'
                  }
                `}>
                  <IconComponent className="h-4 w-4" />
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {card.badge ? (
                      <Badge 
                        variant={card.color === 'blue' ? 'default' : 'secondary'}
                        className={`
                          text-sm font-bold
                          ${card.color === 'blue' 
                            ? 'bg-blue-600 hover:bg-blue-700' 
                            : 'bg-green-600 hover:bg-green-700'
                          } text-white
                        `}
                      >
                        {card.value}
                      </Badge>
                    ) : (
                      <div className={`
                        text-2xl font-bold
                        ${card.color === 'blue' ? 'text-blue-600' : 
                          card.color === 'green' ? 'text-green-600' : 
                          card.color === 'red' ? 'text-red-600' : 
                          'text-purple-600'
                        }
                      `}>
                        {card.value}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {card.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}