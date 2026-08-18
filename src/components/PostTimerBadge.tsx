import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

interface PostTimerBadgeProps {
  expiresAt: number | null;
  durationMinutes: number | null;
  isClosed?: boolean;
}

export const PostTimerBadge: React.FC<PostTimerBadgeProps> = ({
  expiresAt,
  durationMinutes,
  isClosed,
}) => {
  const [timeLeftStr, setTimeLeftStr] = useState<string>('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!expiresAt) return;

    const updateTimer = () => {
      const remainingMs = expiresAt - Date.now();
      if (remainingMs <= 0) {
        setIsExpired(true);
        setTimeLeftStr('Expiring now...');
        return;
      }

      setIsExpired(false);
      const totalSeconds = Math.floor(remainingMs / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      // Urgent if less than 30 minutes left
      setIsUrgent(remainingMs < 30 * 60 * 1000);

      if (hours > 0) {
        setTimeLeftStr(`${hours}h ${minutes}m left`);
      } else if (minutes > 0) {
        setTimeLeftStr(`${minutes}m ${seconds}s left`);
      } else {
        setTimeLeftStr(`${seconds}s left`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  if (isClosed) {
    return (
      <span className="text-xs font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
        Closed
      </span>
    );
  }

  if (!expiresAt) {
    return (
      <span className="text-xs font-mono text-slate-400">
        Permanent
      </span>
    );
  }

  if (isExpired) {
    return (
      <span className="text-xs font-mono text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200 font-bold animate-pulse">
        0m left
      </span>
    );
  }

  return (
    <span
      className={`text-xs font-mono px-2 py-0.5 rounded border transition-colors ${
        isUrgent
          ? 'text-red-500 bg-red-50 border-red-100 font-bold animate-pulse'
          : 'text-slate-500 bg-slate-50 border-slate-200'
      }`}
      title={`Timer lifespan: ${durationMinutes ? `${durationMinutes}m` : '24h'}`}
    >
      {timeLeftStr}
    </span>
  );
};
