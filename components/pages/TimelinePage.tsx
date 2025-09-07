'use client';

import { motion } from 'framer-motion';
import { addDays, subDays } from 'date-fns';
import { useRotationData } from '@/hooks/useRotationData';
import { getRotationPeriods } from '@/lib/rotationCalculations';
import { 
  RotationTimeline, 
  TimelineStats 
} from '@/components/timeline';

export function TimelinePage() {
  const { 
    schedule, 
    stats, 
    isLoading 
  } = useRotationData();

  // Generate timeline periods (past and future)
  const today = new Date();
  const timelineStart = subDays(today, 180); // 6 months ago
  const timelineEnd = addDays(today, 365); // 1 year ahead

  const periods = schedule 
    ? getRotationPeriods(timelineStart, timelineEnd, schedule)
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold tracking-tight">Rotation Timeline</h1>
        <p className="text-muted-foreground">
          View your rotation history and upcoming periods in chronological order.
        </p>
      </motion.div>

      {/* Timeline Statistics */}
      <TimelineStats 
        periods={periods} 
        stats={stats} 
        isLoading={isLoading} 
      />

      {/* Timeline */}
      <RotationTimeline 
        periods={periods} 
        isLoading={isLoading}
        showPastPeriods={true}
        maxPeriods={15}
      />
    </div>
  );
}