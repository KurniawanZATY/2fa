import React, { useState, useEffect } from 'react';
import { Copy, Check, Zap, Trash2 } from 'lucide-react';
import { generateToken, isValidBase32 } from '../services/otpService';
import CircularTimer from './CircularTimer';

interface QuickGeneratorProps {
  period: 30 | 60;
}

const QuickGenerator: React.FC<QuickGeneratorProps> = ({ period }) => {
  const [secret, setSecret] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(30);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!secret || !isValidBase32(secret)) {
      setToken(null);
      return;
    }

    const update = () => {
      const { token: t, remaining: r } = generateToken(secret, period);
      setToken(t);
      setRemaining(r);
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [secret, period]);

  const handleCopy = () => {
    if (token) {
      navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClear = () => {
    setSecret('');
  };

  const formattedToken = token ? `${token.slice(0, 3)} ${token.slice(3)}` : '--- ---';
  const isValid = secret.length > 0 && isValidBase32(secret);

  return (
    <div className="bg-gradient-to-br from-surface to-background border border-border rounded-2xl p-6 mb-10 shadow-xl relative overflow-hidden group">
      
      <div className="absolute top-0 right-0 p-20 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-2">
            <Zap size={20} className="text-yellow-400 fill-yellow-400" />
            <h2 className="font-bold text-foreground tracking-wide text-lg">Instant Check</h2>
        </div>
        {secret && (
            <button 
                onClick={handleClear}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive font-medium transition-colors bg-surface/50 hover:bg-destructive/10 px-3 py-1.5 rounded-lg"
                title="Clear Secret Key"
            >
               <Trash2 size={14} /> Clear
            </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start relative z-10">
        <div className="w-full md:flex-1">
          <label className="block text-xs text-muted-foreground mb-2 uppercase tracking-wider font-semibold ml-1">
            Enter Secret Key
          </label>
          <div className="relative">
            <input
              type="text"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Paste Base32 key (e.g. JBSWY3...)"
              className="w-full bg-background/50 border border-border rounded-xl px-4 py-4 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-mono uppercase text-lg"
              autoComplete="off"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2 ml-1">
            Code generates automatically. No account created.
          </p>
        </div>

        <div className={`w-full md:w-auto transition-all duration-300 ${isValid ? 'opacity-100 translate-y-0' : 'opacity-50 grayscale'}`}>
           <label className="block text-xs text-muted-foreground mb-2 uppercase tracking-wider font-semibold ml-1 md:text-center">
            Current Code
          </label>
           <div className="bg-background/80 p-4 rounded-xl border border-border flex items-center justify-between md:justify-center gap-6 shadow-inner min-w-[280px]">
               <CircularTimer remaining={remaining} period={period} size={56} strokeWidth={5} />
               
               <div className="flex flex-col items-end md:items-start">
                 <div className="flex items-center gap-3">
                   <span className={`font-mono text-3xl font-bold tracking-widest ${token ? 'text-foreground' : 'text-muted-foreground'}`}>
                     {formattedToken}
                   </span>
                 </div>
                 <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-muted-foreground font-mono uppercase">
                        {token ? 'Expires in ' + remaining + 's' : 'Waiting for key...'}
                    </span>
                    <button
                        onClick={handleCopy}
                        disabled={!token}
                        className="text-primary hover:text-foreground disabled:opacity-0 transition-all text-xs flex items-center gap-1 font-medium"
                    >
                        {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                    </button>
                 </div>
               </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default QuickGenerator;