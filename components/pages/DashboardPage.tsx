'use client';

import { motion } from 'framer-motion';
import { addMonths, subMonths } from 'date-fns';
import { useRotationData } from '@/hooks/useRotationData';
import { 
  StatusCards, 
  RotationProgress, 
  QuickStats, 
  UpcomingRotations 
} from '@/components/dashboard';

export function DashboardPage() {
  const { 
    schedule, 
    stats, 
    isLoading, 
    getRotationDaysForRange, 
    getUpcomingRotationPeriods 
  } = useRotationData();

  // Get upcoming periods for the next 3 months
  const upcomingPeriods = getUpcomingRotationPeriods(6);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to OffshoreMATE! Track your rotation schedule and plan ahead.
        </p>
      </motion.div>

      {/* Status Cards */}
      <StatusCards stats={stats} isLoading={isLoading} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Rotation Progress */}
          <RotationProgress stats={stats} isLoading={isLoading} />
          
          {/* Quick Stats */}
          <QuickStats 
            stats={stats} 
            schedule={schedule} 
            isLoading={isLoading} 
          />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Upcoming Rotations */}
          <UpcomingRotations 
            upcomingPeriods={upcomingPeriods} 
            isLoading={isLoading} 
          />
        </div>
      </div>
    </div>
  );
}