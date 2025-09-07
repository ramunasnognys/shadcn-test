'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  Download, 
  Upload, 
  Trash2, 
  Shield,
  AlertTriangle,
  CheckCircle,
  FileText,
  HardDrive
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  exportData,
  importData,
  createBackup,
  listBackups,
  restoreFromBackup,
  deleteBackup,
  clearAllData,
  getStorageInfo
} from '@/lib/storage';
import { format } from 'date-fns';

interface DataManagementProps {
  onDataChange?: () => void;
}

export function DataManagement({ onDataChange }: DataManagementProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [backupName, setBackupName] = useState('');
  const [backups, setBackups] = useState(listBackups());
  const [storageInfo, setStorageInfo] = useState(getStorageInfo());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const refreshData = () => {
    setBackups(listBackups());
    setStorageInfo(getStorageInfo());
    onDataChange?.();
  };

  const handleExport = () => {
    try {
      setIsLoading(true);
      const data = exportData();
      
      if (!data) {
        showMessage('error', 'No data to export. Please set up your rotation schedule first.');
        return;
      }

      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `offshoremate-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showMessage('success', 'Data exported successfully!');
    } catch (error) {
      showMessage('error', 'Failed to export data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const result = importData(content);
        
        if (result.success) {
          showMessage('success', 'Data imported successfully!');
          refreshData();
        } else {
          showMessage('error', result.error || 'Failed to import data.');
        }
      } catch (error) {
        showMessage('error', 'Invalid file format. Please select a valid backup file.');
      } finally {
        setIsLoading(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    
    reader.readAsText(file);
  };

  const handleCreateBackup = () => {
    if (!storageInfo.scheduleExists) {
      showMessage('error', 'No rotation schedule to backup. Please create one first.');
      return;
    }

    setIsLoading(true);
    try {
      const success = createBackup(backupName || undefined);
      if (success) {
        showMessage('success', 'Backup created successfully!');
        setBackupName('');
        refreshData();
      } else {
        showMessage('error', 'Failed to create backup.');
      }
    } catch (error) {
      showMessage('error', 'Failed to create backup.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestoreBackup = (backupKey: string) => {
    setIsLoading(true);
    try {
      const success = restoreFromBackup(backupKey);
      if (success) {
        showMessage('success', 'Data restored successfully!');
        refreshData();
      } else {
        showMessage('error', 'Failed to restore backup.');
      }
    } catch (error) {
      showMessage('error', 'Failed to restore backup.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteBackup = (backupKey: string) => {
    if (window.confirm('Are you sure you want to delete this backup?')) {
      setIsLoading(true);
      try {
        const success = deleteBackup(backupKey);
        if (success) {
          showMessage('success', 'Backup deleted successfully!');
          refreshData();
        } else {
          showMessage('error', 'Failed to delete backup.');
        }
      } catch (error) {
        showMessage('error', 'Failed to delete backup.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClearAllData = () => {
    if (window.confirm('⚠️ This will permanently delete ALL your data including schedules, settings, and backups. This action cannot be undone. Are you sure?')) {
      setIsLoading(true);
      try {
        const success = clearAllData();
        if (success) {
          showMessage('success', 'All data cleared successfully!');
          refreshData();
        } else {
          showMessage('error', 'Failed to clear data.');
        }
      } catch (error) {
        showMessage('error', 'Failed to clear data.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={`
            p-4 rounded-lg border flex items-center gap-3
            ${message.type === 'success' 
              ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300' 
              : 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300'
            }
          `}
        >
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5" />
          ) : (
            <AlertTriangle className="h-5 w-5" />
          )}
          <span className="text-sm">{message.text}</span>
        </motion.div>
      )}

      {/* Storage Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-blue-600" />
            Storage Overview
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-bold text-foreground">
                {storageInfo.scheduleExists ? '✓' : '✗'}
              </div>
              <div className="text-xs text-muted-foreground">Schedule</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-bold text-foreground">
                {storageInfo.backupCount}
              </div>
              <div className="text-xs text-muted-foreground">Backups</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-bold text-foreground">
                {Math.round(storageInfo.estimatedSize / 1024)}KB
              </div>
              <div className="text-xs text-muted-foreground">Size</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-bold text-foreground">
                {storageInfo.hasData ? '✓' : '✗'}
              </div>
              <div className="text-xs text-muted-foreground">Has Data</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export & Import */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Export & Import
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Export Data</Label>
              <Button
                onClick={handleExport}
                disabled={isLoading || !storageInfo.hasData}
                className="w-full justify-start"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Backup File
              </Button>
              <p className="text-xs text-muted-foreground">
                Export all your data as a JSON file for external backup
              </p>
            </div>
            
            <div className="space-y-2">
              <Label>Import Data</Label>
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="w-full justify-start"
                variant="outline"
              >
                <Upload className="h-4 w-4 mr-2" />
                Import Backup File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
              <p className="text-xs text-muted-foreground">
                Import data from a previously exported backup file
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Local Backups */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-blue-600" />
            Local Backups
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Create Backup */}
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-2">
              <Label htmlFor="backup-name">Backup Name (optional)</Label>
              <Input
                id="backup-name"
                placeholder="My backup"
                value={backupName}
                onChange={(e) => setBackupName(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <Button
              onClick={handleCreateBackup}
              disabled={isLoading || !storageInfo.scheduleExists}
            >
              Create Backup
            </Button>
          </div>

          <Separator />

          {/* Backup List */}
          <div className="space-y-3">
            {backups.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No backups created yet</p>
              </div>
            ) : (
              backups.map((backup) => (
                <motion.div
                  key={backup.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary">{backup.name}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {format(backup.date, 'PPP')}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Created {format(backup.date, 'p')}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRestoreBackup(backup.key)}
                      disabled={isLoading}
                    >
                      Restore
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteBackup(backup.key)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 border border-red-200 rounded-lg bg-red-50/50 dark:border-red-800 dark:bg-red-900/10">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-red-900 dark:text-red-100">
                    Clear All Data
                  </h4>
                  <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                    Permanently delete all rotation schedules, settings, and backups. This action cannot be undone.
                  </p>
                  <Button
                    onClick={handleClearAllData}
                    disabled={isLoading || !storageInfo.hasData}
                    variant="destructive"
                    size="sm"
                    className="mt-3"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All Data
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}