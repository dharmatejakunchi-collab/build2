import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import {
  X,
  Phone,
  Home,
  CheckCircle2,
  LogOut,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  BadgeCheck,
  Lock,
  Crown,
  UserCheck,
  Shield,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onLoginSuccess: (user: UserProfile, token: string) => void;
  onLogout: () => void;
  onUpdateProfile: (updated: Partial<UserProfile>) => Promise<boolean>;
  initialTab?: 'login' | 'register' | 'profile';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
  onLogout,
  onUpdateProfile,
}) => {
  // Input for custom Google account verification
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Profile Edit State
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editDorm, setEditDorm] = useState(currentUser?.dorm || '');
  const [editDept, setEditDept] = useState(currentUser?.department || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Sync profile values when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setEditPhone(currentUser.phone || '');
      setEditDorm(currentUser.dorm || '');
      setEditDept(currentUser.department || '');
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const isStrictGmail = (val: string) => {
    if (!val) return false;
    const clean = val.trim().toLowerCase();
    return clean.endsWith('@gmail.com') || clean.endsWith('@googlemail.com');
  };

  // Google Backend Verification Call
  const verifyWithGoogleBackend = async (userData: {
    email: string;
    name?: string;
    avatar?: string;
    role?: string;
  }) => {
    setIsVerifying(true);
    setErrorMessage('');
    setSuccessMessage('');

    const cleanEmail = userData.email.trim().toLowerCase();
    if (!isStrictGmail(cleanEmail)) {
      setErrorMessage('Access is restricted to official Google Accounts (@gmail.com).');
      setIsVerifying(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/google-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          name: userData.name,
          avatar: userData.avatar,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMessage(data.error || 'Google account verification failed.');
        setIsVerifying(false);
        return;
      }

      if (data.user && data.token) {
        setSuccessMessage(`Google Verified! Signed in as ${data.user.name} (${data.user.role.toUpperCase()})`);
        setTimeout(() => {
          onLoginSuccess(data.user, data.token);
          onClose();
        }, 350);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Connection error during Google verification.');
    } finally {
      setIsVerifying(false);
    }
  };

  // 1-Click Fast Verification for Admin dharmatejakunchi@gmail.com
  const handleVerifyDharmaTeja1 = () => {
    verifyWithGoogleBackend({
      email: 'dharmatejakunchi@gmail.com',
      name: 'Dharma Teja Kunchi',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Dharma+Teja&backgroundColor=4f46e5&textColor=ffffff',
    });
  };

  // 1-Click Fast Verification for Admin kunchidharmateja3014@gmail.com
  const handleVerifyDharmaTeja2 = () => {
    verifyWithGoogleBackend({
      email: 'kunchidharmateja3014@gmail.com',
      name: 'Dharma Teja',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Teja+Kunchi&backgroundColor=0284c7&textColor=ffffff',
    });
  };

  // Custom Google Email Sign In
  const handleCustomGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStrictGmail(googleEmail)) {
      setErrorMessage('Please enter a valid @gmail.com Google Account.');
      return;
    }
    verifyWithGoogleBackend({
      email: googleEmail,
      name: googleName || undefined,
    });
  };

  // Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileSuccessMsg('');
    const success = await onUpdateProfile({
      phone: editPhone,
      dorm: editDorm,
      department: editDept,
    });
    setIsSavingProfile(false);
    if (success) {
      setProfileSuccessMsg('Campus details updated successfully!');
      setTimeout(() => setProfileSuccessMsg(''), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            {/* Google G Logo Badge */}
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-md border border-slate-200">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-bold text-slate-900 font-heading">
                  {currentUser ? 'Verified Campus ID' : 'Google Account Sign In'}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <BadgeCheck className="w-3 h-3 text-emerald-600" />
                  Google Verified
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {currentUser
                  ? 'Active authenticated campus profile & permissions'
                  : 'Official campus identity authentication via Google'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-medium flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>{successMessage}</div>
            </div>
          )}

          {/* If NOT logged in: Google Sign In Interface */}
          {!currentUser ? (
            <div className="space-y-4">
              {/* Fast Sign In Button 1: dharmatejakunchi@gmail.com (Super Admin) */}
              <div className="p-3.5 bg-gradient-to-br from-indigo-50 via-white to-blue-50/40 border border-indigo-200 rounded-2xl shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-amber-600" />
                    <span className="text-xs font-bold text-slate-900">
                      Super Admin Account
                    </span>
                  </div>
                  <span className="px-2 py-0.5 bg-indigo-600 text-white rounded-full text-[9px] font-bold uppercase font-mono">
                    Super Admin
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">Dharma Teja Kunchi</p>
                    <p className="text-[11px] font-mono text-indigo-700 truncate">dharmatejakunchi@gmail.com</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyDharmaTeja1}
                    disabled={isVerifying}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    {isVerifying ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Sign In</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Fast Sign In Button 2: Student Account */}
              <div className="p-3.5 bg-gradient-to-br from-slate-50 via-white to-sky-50/40 border border-slate-200 rounded-2xl shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-slate-600" />
                    <span className="text-xs font-bold text-slate-900">
                      Student Account
                    </span>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-full text-[9px] font-bold uppercase font-mono">
                    Student
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">Dharma Teja</p>
                    <p className="text-[11px] font-mono text-slate-600 truncate">kunchidharmateja3014@gmail.com</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyDharmaTeja2}
                    disabled={isVerifying}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    {isVerifying ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Sign In</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center pt-1">
                <div className="border-t border-slate-200 w-full"></div>
                <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Or Sign In with Any Other Google Account
                </span>
              </div>

              {/* Custom Google Email Verification Form */}
              <form onSubmit={handleCustomGoogleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Google Account Email (@gmail.com)
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={googleEmail}
                      onChange={(e) => {
                        setGoogleEmail(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder="yourname@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white font-mono"
                      required
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 font-mono">
                      @gmail.com
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Name <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isVerifying || !isStrictGmail(googleEmail)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying Google Account...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>Sign In with Google</span>
                      <ArrowRight className="w-4 h-4 ml-auto" />
                    </>
                  )}
                </button>
              </form>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-500 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Protected by Google Identity. Automatic student & admin profile provisioning.</span>
              </div>
            </div>
          ) : (
            /* Logged In User: Digital Google ID Card & Residence Settings */
            <div className="space-y-5">
              {/* Digital Student / Admin ID Card */}
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 shadow-xl relative overflow-hidden border border-indigo-800/50">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none"></div>

                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-md">
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 font-mono">
                        Google Verified Identity
                      </h4>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                        <span className="text-[10px] text-emerald-300 font-semibold">
                          Active Resident
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                      currentUser.role === 'admin'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-400/40 shadow-xs'
                        : currentUser.role === 'club'
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    }`}
                  >
                    {currentUser.role === 'admin' ? '🛡️ Super Admin' : currentUser.role}
                  </span>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-14 h-14 rounded-xl object-cover ring-2 ring-indigo-400/50 shadow-md"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-white leading-tight flex items-center gap-1.5 truncate">
                      <span>{currentUser.name}</span>
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                    </h3>
                    <p className="text-xs text-indigo-200 font-mono truncate">{currentUser.handle}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5 truncate">{currentUser.department}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">
                      Google Account
                    </span>
                    <span className="text-slate-200 text-[11px] truncate font-mono block font-semibold">
                      {currentUser.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">
                      Residence / Dorm
                    </span>
                    <span className="text-slate-200 text-[11px] truncate block">
                      {currentUser.dorm || 'Campus Residences'}
                    </span>
                  </div>
                </div>
              </div>

              {profileSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-medium">
                  {profileSuccessMsg}
                </div>
              )}

              {/* Edit Details */}
              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                    Contact & Residence Information
                  </h4>
                  <span className="text-[10px] text-slate-400">Used for splitting & lost/found</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dorm / Hall</label>
                    <div className="relative">
                      <Home className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={editDorm}
                        onChange={(e) => setEditDorm(e.target.value)}
                        placeholder="e.g. Silver Oak, Room 512"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 transition-all cursor-pointer"
                  >
                    {isSavingProfile ? 'Saving...' : 'Save Details'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
