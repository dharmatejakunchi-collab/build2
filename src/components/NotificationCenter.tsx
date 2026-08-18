import React from 'react';
import { NotificationItem } from '../types';
import {
  Bell,
  Clock,
  MessageCircle,
  Calendar,
  AlertTriangle,
  Building2,
  X,
  CheckCircle2,
} from 'lucide-react';

interface NotificationCenterProps {
  notifications: NotificationItem[];
  onClose: () => void;
  onSelectNotification: (item: NotificationItem) => void;
  onClearAll: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onClose,
  onSelectNotification,
  onClearAll,
}) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'expiry':
        return <Clock className="w-4 h-4 text-amber-500" />;
      case 'chat':
        return <MessageCircle className="w-4 h-4 text-sky-500" />;
      case 'rsvp':
        return <Calendar className="w-4 h-4 text-emerald-500" />;
      case 'complaint':
        return <AlertTriangle className="w-4 h-4 text-rose-500" />;
      default:
        return <Building2 className="w-4 h-4 text-indigo-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-2xs flex justify-end animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-sm h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-slate-800" />
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Campus Notifications
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                onClick={onClearAll}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {notifications.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs">
              <Bell className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p>You're all caught up!</p>
              <p className="text-[11px] text-slate-400">Post timers & room updates will show here.</p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectNotification(item)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  item.read
                    ? 'bg-slate-50/70 border-slate-200'
                    : 'bg-amber-50/50 border-amber-200 shadow-2xs'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-white shadow-2xs shrink-0 mt-0.5">
                    {getIcon(item.type)}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-xs font-bold text-slate-900 leading-snug">{item.title}</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{item.message}</p>
                    <p className="text-[10px] text-slate-400">
                      {Math.round((Date.now() - item.timestamp) / (60 * 1000))}m ago
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
