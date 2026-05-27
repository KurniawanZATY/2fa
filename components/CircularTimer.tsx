import React from 'react';
import { clsx } from 'clsx';

interface CircularTimerProps {
  remaining: number;
  period: 30 | 60;
  size?: number;
  strokeWidth?: number;
}

const CircularTimer: React.FC<CircularTimerProps> = ({ 
  remaining, 
  period, 
  size = 40, 
  strokeWidth = 4 
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = remaining / period;
  const dashOffset = circumference - progress * circumference;

  const getColor = () => {
    if (remaining <= 5) return 'text-red-500';
    if (remaining <= 10) return 'text-yellow-500';
    return 'text-emerald-500';
  };

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full">
        <circle
          className="text-border"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={clsx("transition-all duration-1000 ease-linear", getColor())}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-muted-foreground">
        {remaining}
      </span>
    </div>
  );
};

export default CircularTimer;