'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  Anchor, 
  Home,
  Calendar,
  Save,
  RotateCcw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { 
  RotationSchedule, 
  RotationPattern, 
  ROTATION_PATTERNS 
} from '@/lib/types';
import { calculateRotationEfficiency } from '@/lib/rotationCalculations';
import { format } from 'date-fns';

interface RotationSettingsProps {
  schedule: RotationSchedule | null;
  onSave: (scheduleData: Omit<RotationSchedule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdate?: (updates: Partial<RotationSchedule>) => void;
  isLoading?: boolean;
}

export function RotationSettings({ 
  schedule, 
  onSave, 
  onUpdate, 
  isLoading 
}: RotationSettingsProps) {
  const [selectedPattern, setSelectedPattern] = useState<RotationPattern | null>(
    schedule?.pattern || ROTATION_PATTERNS[0]
  );
  const [startDate, setStartDate] = useState<Date>(
    schedule?.startDate || new Date()
  );
  const [isCurrentlyOnRig, setIsCurrentlyOnRig] = useState<boolean>(
    schedule?.isCurrentlyOnRig || false
  );
  const [customDaysOn, setCustomDaysOn] = useState<string>('14');
  const [customDaysOff, setCustomDaysOff] = useState<string>('14');
  const [showCalendar, setShowCalendar] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Track changes to enable save button
  useEffect(() => {
    if (schedule) {
      const hasChanges = 
        selectedPattern?.id !== schedule.pattern.id ||
        startDate.getTime() !== new Date(schedule.startDate).getTime() ||
        isCurrentlyOnRig !== schedule.isCurrentlyOnRig;
      setHasUnsavedChanges(hasChanges);
    } else {
      setHasUnsavedChanges(true); // New schedule
    }
  }, [selectedPattern, startDate, isCurrentlyOnRig, schedule]);

  const handlePatternChange = (patternId: string) => {
    const pattern = ROTATION_PATTERNS.find(p => p.id === patternId);
    if (pattern) {
      if (pattern.id === 'custom') {
        // Create custom pattern with current values
        const customPattern: RotationPattern = {
          ...pattern,
          daysOn: parseInt(customDaysOn) || 14,
          daysOff: parseInt(customDaysOff) || 14,
          name: `${customDaysOn}/${customDaysOff} Custom`
        };
        setSelectedPattern(customPattern);
      } else {
        setSelectedPattern(pattern);
      }
    }
  };

  const handleCustomDaysChange = () => {
    if (selectedPattern?.id === 'custom') {
      const customPattern: RotationPattern = {
        ...selectedPattern,
        daysOn: parseInt(customDaysOn) || 14,
        daysOff: parseInt(customDaysOff) || 14,
        name: `${customDaysOn}/${customDaysOff} Custom`
      };
      setSelectedPattern(customPattern);
    }
  };

  const handleSave = () => {
    if (!selectedPattern) return;

    const scheduleData = {
      pattern: selectedPattern,
      startDate,
      isCurrentlyOnRig
    };

    if (schedule && onUpdate) {
      onUpdate(scheduleData);
    } else {
      onSave(scheduleData);
    }
    setHasUnsavedChanges(false);
  };

  const handleReset = () => {
    if (schedule) {
      setSelectedPattern(schedule.pattern);
      setStartDate(schedule.startDate);
      setIsCurrentlyOnRig(schedule.isCurrentlyOnRig);
    } else {
      setSelectedPattern(ROTATION_PATTERNS[0]);
      setStartDate(new Date());
      setIsCurrentlyOnRig(false);
    }
    setHasUnsavedChanges(false);
  };

  const efficiency = selectedPattern ? calculateRotationEfficiency(selectedPattern) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-blue-600" />
          Rotation Configuration
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Pattern Selection */}
        <div className="space-y-3">
          <Label htmlFor="pattern-select">Rotation Pattern</Label>
          <Select 
            value={selectedPattern?.id || ''} 
            onValueChange={handlePatternChange}
            disabled={isLoading}
          >
            <SelectTrigger id="pattern-select">
              <SelectValue placeholder="Select a rotation pattern" />
            </SelectTrigger>
            <SelectContent>
              {ROTATION_PATTERNS.map((pattern) => (
                <SelectItem key={pattern.id} value={pattern.id}>
                  <div className="flex items-center justify-between w-full">
                    <span>{pattern.name}</span>
                    {pattern.id !== 'custom' && (
                      <Badge variant="secondary" className="ml-2">
                        {pattern.daysOn}/{pattern.daysOff}
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {selectedPattern && (
            <p className="text-sm text-muted-foreground">
              {selectedPattern.description}
            </p>
          )}
        </div>

        {/* Custom Pattern Configuration */}
        {selectedPattern?.id === 'custom' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 p-4 border rounded-lg bg-muted/30"
          >
            <h4 className="font-medium flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Custom Pattern Settings
            </h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="days-on">Days On Rig</Label>
                <Input
                  id="days-on"
                  type="number"
                  min="1"
                  max="365"
                  value={customDaysOn}
                  onChange={(e) => setCustomDaysOn(e.target.value)}
                  onBlur={handleCustomDaysChange}
                  disabled={isLoading}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="days-off">Days At Home</Label>
                <Input
                  id="days-off"
                  type="number"
                  min="1"
                  max="365"
                  value={customDaysOff}
                  onChange={(e) => setCustomDaysOff(e.target.value)}
                  onBlur={handleCustomDaysChange}
                  disabled={isLoading}
                />
              </div>
            </div>
          </motion.div>
        )}

        <Separator />

        {/* Start Date Selection */}
        <div className="space-y-3">
          <Label>Schedule Start Date</Label>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setShowCalendar(!showCalendar)}
              disabled={isLoading}
              className="justify-start"
            >
              <Calendar className="h-4 w-4 mr-2" />
              {format(startDate, 'PPP')}
            </Button>
            
            {startDate.toDateString() !== new Date().toDateString() && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStartDate(new Date())}
                disabled={isLoading}
              >
                Set to Today
              </Button>
            )}
          </div>
          
          {showCalendar && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="border rounded-lg p-3 bg-background"
            >
              <CalendarComponent
                mode="single"
                selected={startDate}
                onSelect={(date) => {
                  if (date) {
                    setStartDate(date);
                    setShowCalendar(false);
                  }
                }}
                disabled={isLoading}
              />
            </motion.div>
          )}
        </div>

        <Separator />

        {/* Current Status */}
        <div className="space-y-3">
          <Label>Current Status on Start Date</Label>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <div className={`
                p-2 rounded-lg
                ${isCurrentlyOnRig 
                  ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30' 
                  : 'bg-green-100 text-green-600 dark:bg-green-900/30'
                }
              `}>
                {isCurrentlyOnRig ? <Anchor className="h-4 w-4" /> : <Home className="h-4 w-4" />}
              </div>
              <div>
                <p className="font-medium">
                  {isCurrentlyOnRig ? 'Starting On Rig' : 'Starting At Home'}
                </p>
                <p className="text-sm text-muted-foreground">
                  Your status on {format(startDate, 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
            
            <Switch
              checked={isCurrentlyOnRig}
              onCheckedChange={setIsCurrentlyOnRig}
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Pattern Efficiency Preview */}
        {efficiency && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 border rounded-lg bg-muted/30"
          >
            <h4 className="font-medium mb-3">Pattern Analysis</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Work %</p>
                <p className="font-semibold text-blue-600">{efficiency.workPercentage}%</p>
              </div>
              <div>
                <p className="text-muted-foreground">Home %</p>
                <p className="font-semibold text-green-600">{efficiency.homePercentage}%</p>
              </div>
              <div>
                <p className="text-muted-foreground">Cycle Length</p>
                <p className="font-semibold">{efficiency.cycleDuration} days</p>
              </div>
              <div>
                <p className="text-muted-foreground">Cycles/Year</p>
                <p className="font-semibold">{efficiency.cyclesPerYear}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={isLoading || !hasUnsavedChanges}
            className="flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          
          <Button
            onClick={handleSave}
            disabled={isLoading || !hasUnsavedChanges || !selectedPattern}
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {schedule ? 'Update Schedule' : 'Create Schedule'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}