import React from 'react';
import { UserProfile } from '../types';
import {
  Flame,
  Building2,
  Calendar,
  MessageSquareWarning,
  ShieldCheck,
} from 'lucide-react';

interface SidebarProps {
  currentUser: UserProfile | null;
  onSwitchUser: (user: UserProfile) => void;
  activeTab: 'feed' | 'club' | 'calendar' | 'complaints' | 'admin';
  onTabChange: (tab: 'feed' | 'club' | 'calendar' | 'complaints' | 'admin') => void;
  selectedHashtag: string;
  onSelectHashtag: (tag: string) => void;
  onOpenAuth: (tab?: 'login' | 'register' | 'profile') => void;
  onLogout: () => void;
  stats: {
    activeFoodSplits: number;
    activeCabSplits: number;
    activeResell: number;
    openComplaints: number;
    upcomingEventsCount: number;
    autoDeletedCount: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  activeTab,
  onTabChange,
  selectedHashtag,
  onSelectHashtag,
  stats,
}) => {
  const navItems = [
    { id: 'feed', label: 'Student Feed', icon: Flame, badge: 'Live' },
    {
      id: 'club',
      label: 'Club Section',
      icon: Building2,
      badge: currentUser && currentUser.role !== 'student' ? 'Official' : undefined,
    },
    { id: 'calendar', label: 'Event Calendar', icon: Calendar, badge: String(stats.upcomingEventsCount) },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning, badge: 'Anon' },
    ...(currentUser && currentUser.role === 'admin'
      ? [{ id: 'admin', label: 'Admin Console', icon: ShieldCheck, badge: 'Admin' }]
      : []),
  ];

  const filterTags = [
    { tag: 'all', label: 'All Buzz', color: 'bg-indigo-500' },
    { tag: '#foodsplit', label: '#foodsplit', color: 'bg-orange-400' },
    { tag: '#cabsplit', label: '#cabsplit', color: 'bg-blue-400' },
    { tag: '#resell', label: '#resell', color: 'bg-green-400' },
    { tag: '#lost', label: '#lost / #found', color: 'bg-purple-400' },
  ];

  return (
    <aside className="w-64 lg:w-72 bg-white border-r border-slate-200 flex flex-col p-6 h-full shrink-0 select-none">
      {/* Brand Logo */}
      <div
        className="flex items-center gap-3 mb-8 cursor-pointer"
        onClick={() => onTabChange('feed')}
      >
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-200">
          B
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold tracking-tight text-slate-900 leading-none font-heading">
            Campus Buzz
          </span>
          <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">
            Student Life Hub
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="space-y-1 mb-8">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id as any)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md font-semibold text-sm transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isActive ? 'bg-indigo-200/70 text-indigo-800' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Filter Tags Section */}
      <div className="mb-6">
        <h3 className="px-3 text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 font-mono">
          Filter Tags
        </h3>
        <div className="space-y-1">
          {filterTags.map((item) => {
            const isSelected =
              item.tag === 'all'
                ? selectedHashtag === 'all'
                : item.tag === '#lost'
                ? selectedHashtag === '#lost' || selectedHashtag === '#found'
                : selectedHashtag === item.tag;

            return (
              <button
                key={item.tag}
                onClick={() => {
                  onTabChange('feed');
                  onSelectHashtag(item.tag);
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-sm transition-colors text-left cursor-pointer ${
                  isSelected && activeTab === 'feed'
                    ? 'bg-slate-100 font-bold text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{item.label}</span>
                <span className={`w-2 h-2 ${item.color} rounded-full`}></span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Campus Status Footer */}
      <div className="mt-auto pt-4 border-t border-slate-100">
        <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Campus Network</span>
            </span>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100/60 px-1.5 py-0.5 rounded font-bold">
              Active
            </span>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            Verified @gmail.com ecosystem with 24/7 student moderation & instant coordination.
          </p>
        </div>
      </div>
    </aside>
  );
};
