import React from 'react';
import { UserProfile, UserRole } from '../types';
import { MOCK_USERS } from '../data/mockUsers';
import {
  Flame,
  Calendar,
  MessageSquareWarning,
  Bell,
  Plus,
  Search,
  Building2,
  Menu,
  X,
  Sparkles,
  LogIn,
  LogOut,
  User,
  CreditCard,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';

interface HeaderProps {
  currentUser: UserProfile | null;
  onSwitchUser: (user: UserProfile) => void;
  activeTab: 'feed' | 'club' | 'calendar' | 'complaints' | 'admin';
  onTabChange: (tab: 'feed' | 'club' | 'calendar' | 'complaints' | 'admin') => void;
  onOpenNewPost: () => void;
  onOpenNotifications: () => void;
  onOpenAuth: (tab?: 'login' | 'register' | 'profile') => void;
  onLogout: () => void;
  unreadCount: number;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  stats: {
    activeFoodSplits: number;
    activeCabSplits: number;
    activeResell: number;
    openComplaints: number;
    upcomingEventsCount: number;
    autoDeletedCount: number;
  };
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onSwitchUser,
  activeTab,
  onTabChange,
  onOpenNewPost,
  onOpenNotifications,
  onOpenAuth,
  onLogout,
  unreadCount,
  searchQuery = '',
  onSearchChange,
  stats,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);

  const getPageTitle = () => {
    switch (activeTab) {
      case 'feed':
        return "What's the buzz?";
      case 'club':
        return 'Official Broadcasts';
      case 'calendar':
        return 'Campus Event Calendar';
      case 'complaints':
        return 'Community Voice';
      case 'admin':
        return 'Campus Administration';
      default:
        return "What's the buzz?";
    }
  };

  const getButtonLabel = () => {
    switch (activeTab) {
      case 'club':
        return currentUser && currentUser.role !== 'student' ? 'Publish Broadcast' : 'New Post';
      case 'calendar':
        return !currentUser || currentUser.role === 'student' ? 'Request Event' : 'Create Event';
      case 'complaints':
        return 'Raise Issue';
      case 'admin':
        return 'New Post';
      default:
        return 'New Post';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 shrink-0 sticky top-0 z-30">
      {/* Top Campus Pulse Strip */}
      <div className="bg-slate-900 text-slate-300 text-xs px-6 py-1.5 flex items-center justify-between overflow-x-auto gap-4">
        <div className="flex items-center gap-3 whitespace-nowrap">
          <span className="flex items-center gap-1 text-indigo-400 font-bold uppercase tracking-wider text-[10px]">
            <Sparkles className="w-3 h-3 text-indigo-400" /> Pulse
          </span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-300">
            🍕 <strong>{stats.activeFoodSplits}</strong> Food Splits
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-300">
            🚖 <strong>{stats.activeCabSplits}</strong> Cab Pools
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-300">
            🛍️ <strong>{stats.activeResell}</strong> Resell
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-300">
            📅 <strong>{stats.upcomingEventsCount}</strong> Events
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-indigo-300 font-medium">
            📢 <strong>{stats.openComplaints}</strong> Open Issues
          </span>
        </div>

        {stats.autoDeletedCount > 0 && (
          <span className="text-[11px] text-slate-400 font-mono hidden md:inline">
            ⚡ {stats.autoDeletedCount} expired posts auto-cleaned
          </span>
        )}
      </div>

      {/* Main Header Bar */}
      <div className="h-18 px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left Side: Mobile Menu Button & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 font-heading tracking-tight">
              {getPageTitle()}
            </h2>
          </div>
        </div>

        {/* Right Side: Search, Notifications, Auth Avatar & Action Button */}
        <div className="flex items-center gap-3">
          {/* Search Input */}
          {onSearchChange && (
            <div className="relative hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search hashtags, items..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-48 md:w-56 pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
          )}

          {/* Notification Bell */}
          <button
            id="btn-notifications-header"
            onClick={onOpenNotifications}
            className="relative p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* New Post Button */}
          <button
            id="btn-new-post-header"
            onClick={onOpenNewPost}
            className="bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold shadow-md shadow-indigo-200 transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{getButtonLabel()}</span>
            <span className="sm:hidden">Post</span>
          </button>

          {/* User Account / Profile Section in Far Top Right */}
          {currentUser ? (
            <div className="relative shrink-0">
              <button
                id="btn-user-profile-header"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`flex items-center gap-2 p-1.5 pl-2 pr-3 rounded-full border transition-all cursor-pointer ${
                  userMenuOpen
                    ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/20'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                }`}
                aria-label="User Profile Menu"
              >
                <div className="relative">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-white shadow-xs"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                </div>
                
                <div className="hidden md:flex flex-col text-left">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-900 max-w-[120px] truncate leading-tight">
                      {currentUser.name}
                    </span>
                    {currentUser.verified && (
                      <CheckCircle2 className="w-3 h-3 text-blue-600 shrink-0" />
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium capitalize leading-tight">
                    {currentUser.role === 'admin' ? 'Campus Admin' : currentUser.role === 'club' ? 'Club Lead' : 'Student'}
                  </span>
                </div>

                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${userMenuOpen ? 'rotate-180 text-indigo-600' : ''}`} />
              </button>

              {/* Rich Top-Right User Dropdown Card */}
              {userMenuOpen && (
                <>
                  {/* Backdrop for outside click */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  ></div>

                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    
                    {/* User Identity Header Card */}
                    <div className="p-3 bg-gradient-to-br from-indigo-50/80 to-slate-50 rounded-xl border border-indigo-100/80 mb-2">
                      <div className="flex items-start gap-3">
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-500/30 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <p className="text-xs font-bold text-slate-900 truncate font-heading">
                              {currentUser.name}
                            </p>
                            {currentUser.verified && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-600 truncate font-mono">
                            {currentUser.email}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 uppercase font-mono">
                              {currentUser.role}
                            </span>
                            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100/70 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                              <ShieldCheck className="w-3 h-3 text-emerald-600" />
                              <span>Google Verified</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {currentUser.department && (
                        <div className="mt-2 pt-2 border-t border-indigo-100/60 text-[10px] text-slate-600 flex items-center justify-between">
                          <span className="truncate">{currentUser.department}</span>
                          {currentUser.dorm && <span className="text-slate-500 shrink-0 ml-1">📍 {currentUser.dorm}</span>}
                        </div>
                      )}
                    </div>

                    {/* Navigation Actions */}
                    <div className="space-y-0.5">
                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => {
                            onTabChange('admin');
                            setUserMenuOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 bg-rose-50/70 hover:bg-rose-100/70 border border-rose-200/80 rounded-xl flex items-center gap-2.5 text-xs font-bold text-rose-900 transition-colors cursor-pointer mb-1"
                        >
                          <div className="p-1.5 rounded-lg bg-rose-200/80 text-rose-700">
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1">
                            <p className="leading-tight">Admin Console & User Delegation</p>
                            <p className="text-[10px] text-rose-600 font-normal">Manage roles, assign admins, and designate clubs</p>
                          </div>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          onOpenAuth('profile');
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-xl flex items-center gap-2.5 text-xs font-bold text-slate-800 transition-colors cursor-pointer"
                      >
                        <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                          <CreditCard className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1">
                          <p className="leading-tight">My Digital Campus ID & Profile</p>
                          <p className="text-[10px] text-slate-400 font-normal">View verified credentials and status</p>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          onOpenAuth('login');
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                      >
                        <div className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1">
                          <p className="leading-tight">Google Account / Switch Account</p>
                          <p className="text-[10px] text-slate-400 font-normal">Sign in with any verified @gmail.com</p>
                        </div>
                      </button>
                    </div>

                    {/* Sign Out Button */}
                    <div className="pt-1 border-t border-slate-100">
                      <button
                        onClick={() => {
                          onLogout();
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-rose-50 rounded-xl flex items-center gap-2.5 text-xs font-bold text-rose-600 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out of Campus Buzz</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-bold shadow-md shadow-indigo-200 transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white p-4 space-y-3 animate-in slide-in-from-top-2">
          <div className="space-y-1">
            <button
              onClick={() => {
                onTabChange('feed');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm cursor-pointer ${
                activeTab === 'feed' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>Student Feed</span>
            </button>

            <button
              onClick={() => {
                onTabChange('club');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm cursor-pointer ${
                activeTab === 'club' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Club Section</span>
            </button>

            <button
              onClick={() => {
                onTabChange('calendar');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm cursor-pointer ${
                activeTab === 'calendar' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Event Calendar</span>
            </button>

            <button
              onClick={() => {
                onTabChange('complaints');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm cursor-pointer ${
                activeTab === 'complaints' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
              }`}
            >
              <MessageSquareWarning className="w-4 h-4" />
              <span>Complaints</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100">
            {currentUser ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">{currentUser.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onOpenAuth('profile');
                      setMobileMenuOpen(false);
                    }}
                    className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold"
                  >
                    My ID
                  </button>
                  <button
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth('login');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In with Gmail</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
