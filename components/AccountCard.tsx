import React, { useState, useEffect } from 'react';
import { Copy, Check, Trash2 } from 'lucide-react';
import { generateToken } from '../services/otpService';
import CircularTimer from './CircularTimer';
import type { Account } from '../types';

interface AccountCardProps {
  account: Account;
  onDelete: (id: string) => void;
  period: 30 | 60;
}

const AccountCard: React.FC<AccountCardProps> = ({ account, onDelete, period }) => {
  const [token, setToken] = useState('000000');
  const [remaining, setRemaining] = useState(30);
  const [copied, setCopied] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const confirmTimeoutRef = React.useRef<number | null>(null);

  // Update token every second to sync with time
  useEffect(() => {
    const update = () => {
      const { token: newToken, remaining: newRemaining } = generateToken(account.secret, period);
      setToken(newToken);
      setRemaining(newRemaining);
    };

    update(); // Initial call
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [account.secret, period]);
  
  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
        if (confirmTimeoutRef.current) {
            clearTimeout(confirmTimeoutRef.current);
        }
    };
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleDeleteClick = () => {
    if (isConfirmingDelete) {
        if (confirmTimeoutRef.current) {
            clearTimeout(confirmTimeoutRef.current);
        }
        onDelete(account.id);
    } else {
        setIsConfirmingDelete(true);
        confirmTimeoutRef.current = window.setTimeout(() => {
            setIsConfirmingDelete(false);
        }, 3000); // 3-second window to confirm
    }
  };

  const formattedToken = `${token.slice(0, 3)} ${token.slice(3)}`;

  return (
    <div className="group relative bg-surface border border-border hover:border-primary/50 rounded-xl p-5 shadow-lg transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground tracking-wide">{account.label}</h3>
          <p className="text-xs text-muted-foreground font-mono mt-1">
            {account.issuer || 'Authenticator'}
          </p>
        </div>
        <div className="flex items-center gap-3">
             <CircularTimer remaining={remaining} period={period} />
        </div>
      </div>

      <div className="flex justify-between items-end">
        <div className="font-mono text-4xl font-bold tracking-wider text-primary tabular-nums">
          {formattedToken}
        </div>
        
        <div className="flex gap-2">
            <button
                onClick={handleDeleteClick}
                className={`p-2 rounded-lg transition-all text-sm flex items-center gap-1.5 ${
                    isConfirmingDelete
                    ? 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                    : 'text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                }`}
                title={isConfirmingDelete ? 'Click again to confirm' : 'Delete Account'}
            >
                {isConfirmingDelete ? (
                    <>
                        <Check size={16} /> Confirm
                    </>
                ) : (
                    <Trash2 size={18} />
                )}
            </button>
            <button
            onClick={handleCopy}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-border rounded-lg transition-colors flex items-center gap-2"
            title="Copy Code"
            >
            {copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} />}
            </button>
        </div>
      </div>
    </div>
  );
};

export default AccountCard;