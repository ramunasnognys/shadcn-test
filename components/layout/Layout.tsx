'use client';

import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { Navigation } from './Navigation';
import { NavigationTab } from '@/lib/types';
import { useRotationData } from '@/hooks/useRotationData';

interface LayoutProps {
  children: ReactNode;
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
}

export function Layout({ children, currentTab, onTabChange }: LayoutProps) {
  const { stats } = useRotationData();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <Header 
        currentTab={currentTab} 
        onTabChange={onTabChange}
        currentStatus={stats?.currentStatus}
        daysRemaining={stats?.daysUntilNextChange}
      />

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 mb-16 md:mb-0">
        {children}
      </main>

      {/* Footer - hidden on mobile when bottom navigation is shown */}
      <div className="hidden md:block">
        <Footer />
      </div>

      {/* Bottom Navigation for Mobile */}
      <Navigation 
        currentTab={currentTab} 
        onTabChange={onTabChange} 
        variant="bottom" 
      />
    </div>
  );
}