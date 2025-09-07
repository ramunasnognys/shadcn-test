'use client';

import { motion } from 'framer-motion';
import { 
  Home, 
  Calendar, 
  BarChart3, 
  Settings 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NavigationTab } from '@/lib/types';

interface NavigationProps {
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  variant?: 'bottom' | 'sidebar';
}

const navItems: { id: NavigationTab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <Home className="h-5 w-5" /> },
  { id: 'calendar', label: 'Calendar', icon: <Calendar className="h-5 w-5" /> },
  { id: 'timeline', label: 'Timeline', icon: <BarChart3 className="h-5 w-5" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
];

export function Navigation({ currentTab, onTabChange, variant = 'bottom' }: NavigationProps) {
  if (variant === 'bottom') {
    return (
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t md:hidden">
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => onTabChange(item.id)}
                className={`
                  flex flex-col items-center justify-center gap-1 px-2 py-2
                  transition-colors relative
                  ${isActive 
                    ? 'text-blue-600' 
                    : 'text-muted-foreground hover:text-foreground'
                  }
                `}
              >
                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute top-0 left-1/2 w-8 h-0.5 bg-blue-600 rounded-full transform -translate-x-1/2"
                  />
                )}
                
                {/* Icon */}
                <div className={`
                  transition-transform
                  ${isActive ? 'scale-110' : 'scale-100'}
                `}>
                  {item.icon}
                </div>
                
                {/* Label */}
                <span className="text-xs font-medium truncate max-w-full">
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    );
  }

  // Sidebar variant
  return (
    <nav className="flex flex-col gap-2 p-4">
      {navItems.map((item) => {
        const isActive = currentTab === item.id;
        
        return (
          <Button
            key={item.id}
            variant={isActive ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onTabChange(item.id)}
            className={`
              justify-start gap-3 w-full
              ${isActive 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'hover:bg-muted'
              }
            `}
          >
            {item.icon}
            <span>{item.label}</span>
          </Button>
        );
      })}
    </nav>
  );
}