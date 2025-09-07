'use client';

import { motion } from 'framer-motion';
import { 
  Anchor, 
  Home, 
  Calendar,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function CalendarLegend() {
  const legendItems = [
    {
      icon: <div className="w-4 h-4 rounded-full bg-blue-600"></div>,
      label: 'On Rig Days',
      description: 'Working offshore on the rig',
      color: 'blue',
      detail: 'Work period'
    },
    {
      icon: <div className="w-4 h-4 rounded-full bg-green-600"></div>,
      label: 'At Home Days',
      description: 'Rest period at home',
      color: 'green',
      detail: 'Rest period'
    },
    {
      icon: <div className="w-4 h-4 rounded-full bg-orange-500"></div>,
      label: 'Today',
      description: 'Current date marker',
      color: 'orange',
      detail: 'Current day'
    },
    {
      icon: <div className="w-4 h-4 rounded border-2 border-blue-600 bg-transparent"></div>,
      label: 'Selected Date',
      description: 'Currently selected date',
      color: 'blue',
      detail: 'Selection'
    }
  ];

  const calendarFeatures = [
    'Click any date to view details',
    'Navigate months with arrow buttons',
    'Quick jump to today with "Today" button',
    'Weekend days have subtle background',
    'Past and future rotations clearly visible'
  ];

  return (
    <div className="space-y-4">
      {/* Main Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Info className="h-5 w-5 text-blue-600" />
            Calendar Legend
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {legendItems.map((item, index) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex-shrink-0">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm text-foreground">
                      {item.label}
                    </span>
                    <Badge 
                      variant="secondary" 
                      className="text-xs px-2 py-0"
                    >
                      {item.detail}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Calendar Features */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5 text-green-600" />
            How to Use
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <ul className="space-y-2">
            {calendarFeatures.map((feature, index) => (
              <motion.li
                key={feature}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                className="flex items-start gap-2 text-sm"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 flex-shrink-0"></div>
                <span className="text-muted-foreground">{feature}</span>
              </motion.li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Rotation Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-900/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-600 text-white">
                <Anchor className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-medium text-blue-900 dark:text-blue-100">
                  Rig Rotation
                </h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Active work period offshore
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-600 text-white">
                <Home className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-medium text-green-900 dark:text-green-100">
                  Home Time
                </h4>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Rest period at home
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}