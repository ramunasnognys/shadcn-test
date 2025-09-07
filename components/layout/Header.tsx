'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Menu, 
  X, 
  Anchor, 
  Settings, 
  Calendar, 
  BarChart3,
  Home 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NavigationTab } from '@/lib/types';

interface HeaderProps {
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  currentStatus?: 'on-rig' | 'at-home' | null;
  daysRemaining?: number;
}

const navItems: { id: NavigationTab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <Home className="h-4 w-4" /> },
  { id: 'calendar', label: 'Calendar', icon: <Calendar className="h-4 w-4" /> },
  { id: 'timeline', label: 'Timeline', icon: <BarChart3 className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export function Header({ currentTab, onTabChange, currentStatus, daysRemaining }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getStatusBadge = () => {
    if (!currentStatus) return null;

    const isOnRig = currentStatus === 'on-rig';
    const variant = isOnRig ? 'default' : 'secondary';
    const statusText = isOnRig ? 'On Rig' : 'At Home';
    
    return (
      <div className="flex items-center gap-2">
        <Badge variant={variant} className={`
          ${isOnRig 
            ? 'bg-blue-600 hover:bg-blue-700 text-white' 
            : 'bg-green-600 hover:bg-green-700 text-white'
          }
        `}>
          {statusText}
        </Badge>
        {daysRemaining !== undefined && daysRemaining >= 0 && (
          <span className="text-sm text-muted-foreground">
            {daysRemaining === 0 
              ? 'Last day!' 
              : `${daysRemaining} day${daysRemaining === 1 ? '' : 's'} left`
            }
          </span>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ rotate: 15, scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600 text-white"
          >
            <Anchor className="h-6 w-6" />
          </motion.div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-foreground">OffshoreMATE</h1>
            <p className="text-xs text-muted-foreground hidden sm:block">Rotation Schedule Tracker</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Button
              key={item.id}
              variant={currentTab === item.id ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onTabChange(item.id)}
              className={`
                flex items-center gap-2 transition-colors
                ${currentTab === item.id 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                  : 'hover:bg-muted'
                }
              `}
            >
              {item.icon}
              <span className="hidden lg:inline">{item.label}</span>
            </Button>
          ))}
        </nav>

        {/* Status Badge and Mobile Menu */}
        <div className="flex items-center gap-3">
          {/* Status Badge - hidden on small screens */}
          <div className="hidden sm:block">
            {getStatusBadge()}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden border-t bg-background"
        >
          <div className="container px-4 py-4 space-y-2">
            {/* Mobile Status Badge */}
            <div className="pb-2 border-b">
              {getStatusBadge()}
            </div>

            {/* Mobile Navigation Items */}
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={currentTab === item.id ? 'default' : 'ghost'}
                size="sm"
                onClick={() => {
                  onTabChange(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`
                  w-full justify-start gap-3
                  ${currentTab === item.id 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'hover:bg-muted'
                  }
                `}
              >
                {item.icon}
                {item.label}
              </Button>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
}