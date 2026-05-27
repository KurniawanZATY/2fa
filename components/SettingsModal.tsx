import React from 'react';
import { X, Settings, Clock, Download, Sun, Moon } from 'lucide-react';
import { clsx } from 'clsx';
import type { Account } from '../types';

type Theme = 'light' | 'dark';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPeriod: 30 | 60;
  onPeriodChange: (period: 30 | 60) => void;
  accounts: Account[];
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  currentPeriod, 
  onPeriodChange, 
  accounts,
  currentTheme,
  onThemeChange
}) => {
  if (!isOpen) return null;

  const handleExport = () => {
    if (accounts.length === 0) {
      return;
    }
    const fileContent = accounts
      .map(account => `otpauth://totp/${encodeURIComponent(account.label)}?secret=${account.secret}`)
      .join('\n');
    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'authenticator-wanbot-backup.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-surface border border-border rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Settings className="text-primary" />
            Settings
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Sun className="inline-block dark:hidden" size={16} /><Moon className="hidden dark:inline-block" size={16} />
                Appearance
            </label>
            <div className="grid grid-cols-2 gap-3 p-1 bg-background rounded-lg border border-border">
                <button
                    onClick={() => onThemeChange('light')}
                    className={clsx(
                        "w-full text-center py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-2",
                        currentTheme === 'light' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:bg-border hover:text-foreground'
                    )}
                >
                    <Sun size={16} /> Light
                </button>
                <button
                    onClick={() => onThemeChange('dark')}
                    className={clsx(
                        "w-full text-center py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-2",
                        currentTheme === 'dark' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:bg-border hover:text-foreground'
                    )}
                >
                    <Moon size={16} /> Dark
                </button>
            </div>
          </div>
          
          <div className="border-t border-border"></div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Clock size={16} />
                Token Lifetime (Period)
            </label>
            <div className="grid grid-cols-2 gap-3 p-1 bg-background rounded-lg border border-border">
                <button
                    onClick={() => onPeriodChange(30)}
                    className={clsx(
                        "w-full text-center py-2 rounded-md font-medium transition-colors",
                        currentPeriod === 30 ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:bg-border hover:text-foreground'
                    )}
                >
                    30 seconds
                </button>
                <button
                    onClick={() => onPeriodChange(60)}
                    className={clsx(
                        "w-full text-center py-2 rounded-md font-medium transition-colors",
                        currentPeriod === 60 ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:bg-border hover:text-foreground'
                    )}
                >
                    60 seconds
                </button>
            </div>
             <p className="text-xs text-muted-foreground mt-2">
                Most services use 30 seconds. Only change this if you know the service uses a different period.
            </p>
          </div>
          
          <div className="border-t border-border"></div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Download size={16} />
                Export Accounts
            </label>
             <button
                onClick={handleExport}
                disabled={accounts.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-background hover:bg-border border border-border text-foreground px-4 py-3 rounded-lg font-medium transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Save to .txt file
            </button>
            <p className="text-xs text-muted-foreground mt-2">
                Save a backup of your accounts as OTPAuth URIs. Keep this file safe.
            </p>
          </div>
        </div>
        <div className="mt-8">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 px-4 bg-background hover:bg-border border border-border text-foreground rounded-lg font-medium transition-colors"
            >
              Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;