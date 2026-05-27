import React, { useState, useEffect } from 'react';
import { Plus, Shield, Github, Search, Settings } from 'lucide-react';
import AccountCard from './components/AccountCard';
import AddAccountModal from './components/AddAccountModal';
import QuickGenerator from './components/QuickGenerator';
import SettingsModal from './components/SettingsModal';
import type { Account } from './types';

type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [totpPeriod, setTotpPeriod] = useState<30 | 60>(30);
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem('theme');
      if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark'; // Default for server-side rendering
  });

  // Theme management
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'dark' ? 'light' : 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Load accounts and settings from LocalStorage on mount
  useEffect(() => {
    const savedAccounts = localStorage.getItem('2fa-accounts');
    if (savedAccounts) {
      try {
        setAccounts(JSON.parse(savedAccounts));
      } catch (e) {
        console.error("Failed to parse accounts", e);
      }
    }
    
    const savedPeriod = localStorage.getItem('totp-period');
    if (savedPeriod === '60') {
      setTotpPeriod(60);
    } else {
      setTotpPeriod(30); // Default to 30
    }
  }, []);

  // Save accounts to LocalStorage whenever they change
  useEffect(() => {
    localStorage.setItem('2fa-accounts', JSON.stringify(accounts));
  }, [accounts]);

  // Save period to LocalStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('totp-period', String(totpPeriod));
  }, [totpPeriod]);

  const handleAddAccount = (account: Account) => {
    setAccounts((prev) => [...prev, account]);
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts((prev) => prev.filter((acc) => acc.id !== id));
  };

  const filteredAccounts = accounts.filter(acc => 
    acc.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-primary to-accent rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
              <Shield className="text-primary-foreground" size={18} fill="currentColor" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground">
              Authenticator-Wanbot
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors hidden sm:block"
            >
              <Github size={20} />
            </a>
            <button
                onClick={() => setIsSettingsOpen(true)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                title="Settings"
            >
                <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        
        <QuickGenerator period={totpPeriod} />

        <div className="flex items-center gap-4 mb-6">
            <div className="h-px bg-border flex-1"></div>
            <span className="text-muted-foreground text-sm font-medium">SAVED ACCOUNTS</span>
            <div className="h-px bg-border flex-1"></div>
        </div>
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                <input 
                    type="text" 
                    placeholder="Search accounts..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all placeholder-muted-foreground text-sm"
                />
            </div>
            <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-surface hover:bg-border border border-border text-foreground px-6 py-3 rounded-xl font-medium transition-all active:scale-95"
            >
            <Plus size={20} />
            <span>Save New</span>
            </button>
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-12 px-4 border border-dashed border-border rounded-2xl bg-surface/30">
            <p className="text-muted-foreground max-w-sm mx-auto mb-2">
              You haven't saved any accounts yet.
            </p>
            <p className="text-xs text-muted-foreground/70">
                Use the "Instant Check" above for quick access or save accounts for later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAccounts.map((account) => (
              <AccountCard 
                key={account.id} 
                account={account} 
                onDelete={handleDeleteAccount}
                period={totpPeriod}
              />
            ))}
          </div>
        )}

        {filteredAccounts.length === 0 && accounts.length > 0 && (
            <div className="text-center text-muted-foreground py-12">
                No accounts match your search.
            </div>
        )}

      </main>

      <AddAccountModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddAccount}
      />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentPeriod={totpPeriod}
        onPeriodChange={setTotpPeriod}
        accounts={accounts}
        currentTheme={theme}
        onThemeChange={setTheme}
      />
    </div>
  );
};

export default App;