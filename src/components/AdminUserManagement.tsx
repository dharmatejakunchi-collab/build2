import React, { useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import {
  ShieldCheck,
  Users,
  Building2,
  School,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  UserCheck,
  UserPlus,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  Award,
  ChevronDown,
  X,
  Mail,
  Phone,
  MapPin,
  Clock,
  Shield,
  Star,
} from 'lucide-react';

interface AdminUserManagementProps {
  currentUser: UserProfile;
  authToken?: string | null;
}

export const AdminUserManagement: React.FC<AdminUserManagementProps> = ({
  currentUser,
  authToken,
}) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'club' | 'admin'>('all');
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Role Edit Modal State
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [clubAffiliationInput, setClubAffiliationInput] = useState<string>('');
  const [isUpdatingRole, setIsUpdatingRole] = useState<boolean>(false);

  // Delete Confirmation State
  const [userToDelete, setUserToDelete] = useState<UserProfile | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Safe JSON API helper
  const apiCall = async (url: string, options: RequestInit = {}) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        'x-user-id': currentUser.id,
        ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
        ...(options.headers || {}),
      };
      const res = await fetch(url, { ...options, headers });
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await res.json();
      }
      return { success: res.ok, error: res.ok ? undefined : `Server returned status ${res.status}` };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const data = await apiCall('/api/admin/users');
      if (data && data.success && data.users) {
        setUsers(data.users);
      } else {
        showStatus(data?.error || 'Failed to fetch users', 'error');
      }
    } catch (e) {
      console.error('Error fetching admin users:', e);
      showStatus('Network error while fetching campus users', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentUser.id, authToken]);

  const showStatus = (text: string, type: 'success' | 'error') => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
  };

  const handleOpenRoleModal = (user: UserProfile) => {
    setEditingUser(user);
    setSelectedRole(user.role);
    setClubAffiliationInput(user.clubAffiliation || '');
  };

  const handleSaveRole = async () => {
    if (!editingUser) return;
    setIsUpdatingRole(true);
    try {
      const data = await apiCall(`/api/admin/users/${editingUser.id}/role`, {
        method: 'POST',
        body: JSON.stringify({
          role: selectedRole,
          clubAffiliation: selectedRole === 'club' ? clubAffiliationInput.trim() : undefined,
        }),
      });

      if (data && data.success && data.user) {
        setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        showStatus(`Successfully assigned ${selectedRole.toUpperCase()} role to ${editingUser.name}`, 'success');
        setEditingUser(null);
      } else {
        showStatus(data?.error || 'Failed to update user role', 'error');
      }
    } catch (e) {
      console.error('Error updating role:', e);
      showStatus('Network error while updating role', 'error');
    } finally {
      setIsUpdatingRole(false);
    }
  };

  const handleToggleVerify = async (user: UserProfile) => {
    try {
      const data = await apiCall(`/api/admin/users/${user.id}/verify`, {
        method: 'POST',
        body: JSON.stringify({
          verified: !user.verified,
        }),
      });

      if (data && data.success && data.user) {
        setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        showStatus(`Verification status updated for ${user.name}`, 'success');
      } else {
        showStatus(data?.error || 'Failed to update verification', 'error');
      }
    } catch (e) {
      console.error('Error toggling verify:', e);
      showStatus('Network error while updating verification', 'error');
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      const data = await apiCall(`/api/admin/users/${userToDelete.id}`, {
        method: 'DELETE',
      });

      if (data && data.success) {
        setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
        showStatus(`User ${userToDelete.name} has been removed`, 'success');
        setUserToDelete(null);
      } else {
        showStatus(data?.error || 'Failed to delete user', 'error');
      }
    } catch (e) {
      console.error('Error deleting user:', e);
      showStatus('Network error while deleting user', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.handle.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q) ||
      (u.clubAffiliation && u.clubAffiliation.toLowerCase().includes(q));
    return matchesRole && matchesQuery;
  });

  const totalAdmins = users.filter((u) => u.role === 'admin').length;
  const totalClubs = users.filter((u) => u.role === 'club').length;
  const totalStudents = users.filter((u) => u.role === 'student').length;

  return (
    <div className="space-y-6">
      {/* Top Banner / Super Admin Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white border border-indigo-500/20 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1.5 font-mono">
                <ShieldCheck className="w-3.5 h-3.5" />
                Super Admin Console
              </span>
              <span className="text-xs text-indigo-300 font-mono">
                Logged in as <strong className="text-white">{currentUser.name}</strong> ({currentUser.email})
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              <span>Campus User & Role Delegation</span>
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Full administrative authority to grant administrator rights to any registered resident, designate club representatives, promote event organizers, and manage verified campus credentials.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={fetchUsers}
              disabled={isLoading}
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Users</span>
            </button>
          </div>
        </div>

        {/* Floating background decorative shape */}
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Status notification toast */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all animate-in fade-in slide-in-from-top-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-rose-50 text-rose-900 border border-rose-200'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold">Total Registered</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">{users.length}</div>
          <span className="text-[11px] text-slate-500">Google Verified Accounts</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold">Campus Admins</span>
            <Shield className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-600 font-mono">{totalAdmins}</div>
          <span className="text-[11px] text-slate-500">Full Access Rights</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold">Club Representatives</span>
            <Building2 className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-600 font-mono">{totalClubs}</div>
          <span className="text-[11px] text-slate-500">Official Broadcast Rights</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold">Students</span>
            <School className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-600 font-mono">{totalStudents}</div>
          <span className="text-[11px] text-slate-500">Verified Residents</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, @handle, Gmail address, department, or club..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
            />
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
            {[
              { key: 'all', label: 'All Users', count: users.length },
              { key: 'admin', label: 'Admins', count: totalAdmins },
              { key: 'club', label: 'Clubs', count: totalClubs },
              { key: 'student', label: 'Students', count: totalStudents },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setRoleFilter(tab.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  roleFilter === tab.key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    roleFilter === tab.key ? 'bg-indigo-100 text-indigo-700 font-bold' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table / Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-700" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
              Campus Registry ({filteredUsers.length} users)
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Click &quot;Change Role&quot; to assign Admin privileges or Club status
          </span>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
            <span>Loading registered campus accounts...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-slate-700">No users found matching &quot;{searchQuery}&quot;</p>
            <p className="text-slate-400 mt-1">Try modifying your search or role filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredUsers.map((user) => {
              const isSuperAdmin = user.email.toLowerCase() === 'dharmatejakunchi@gmail.com';
              return (
                <div
                  key={user.id}
                  className="p-4.5 hover:bg-slate-50/80 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* User Profile Summary */}
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-11 h-11 rounded-2xl object-cover ring-2 ring-slate-100 shrink-0 shadow-xs"
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black text-slate-900 truncate">
                          {user.name}
                        </span>

                        {isSuperAdmin && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 font-mono">
                            <Star className="w-3 h-3 text-amber-600 fill-amber-500" />
                            Super Admin
                          </span>
                        )}

                        {user.role === 'admin' && !isSuperAdmin && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1 font-mono">
                            <Shield className="w-3 h-3 text-rose-600" />
                            Admin
                          </span>
                        )}

                        {user.role === 'club' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1 font-mono">
                            <Building2 className="w-3 h-3 text-purple-600" />
                            Club Lead
                          </span>
                        )}

                        {user.role === 'student' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                            Student
                          </span>
                        )}

                        {user.verified && (
                          <span className="inline-flex items-center gap-0.5 text-blue-600 text-[11px] font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                            <span className="text-[10px] text-blue-700 font-mono">Verified Gmail</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-500 font-medium">
                        <span className="font-mono text-indigo-600 font-semibold">{user.handle}</span>
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span className="font-mono">{user.email}</span>
                        </span>
                        <span className="text-slate-400">•</span>
                        <span>{user.department}</span>
                        {user.clubAffiliation && (
                          <>
                            <span className="text-slate-400">•</span>
                            <span className="text-purple-700 font-bold bg-purple-50 px-1.5 py-0.2 rounded border border-purple-200">
                              {user.clubAffiliation}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions & Role Management Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end lg:self-center">
                    {/* 1-Click Promote to Admin (if not already admin) */}
                    {user.role !== 'admin' && (
                      <button
                        onClick={async () => {
                          const data = await apiCall(`/api/admin/users/${user.id}/role`, {
                            method: 'POST',
                            body: JSON.stringify({ role: 'admin' }),
                          });
                          if (data && data.success && data.user) {
                            setUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
                            showStatus(`Promoted ${user.name} to Campus Admin!`, 'success');
                          } else {
                            showStatus(data?.error || 'Failed to promote user to Admin', 'error');
                          }
                        }}
                        className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                        title="Promote to Campus Admin with full privileges"
                      >
                        <Shield className="w-3.5 h-3.5 text-rose-600" />
                        <span>Make Admin</span>
                      </button>
                    )}

                    {/* 1-Click Make Club Member */}
                    {user.role !== 'club' && (
                      <button
                        onClick={() => {
                          setEditingUser(user);
                          setSelectedRole('club');
                          setClubAffiliationInput(user.clubAffiliation || 'Campus Society');
                        }}
                        className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                        title="Designate as Club Lead / Representative"
                      >
                        <Building2 className="w-3.5 h-3.5 text-purple-600" />
                        <span>Make Club Lead</span>
                      </button>
                    )}

                    {/* Change Role Button for custom adjustments */}
                    <button
                      onClick={() => handleOpenRoleModal(user)}
                      disabled={isSuperAdmin && currentUser.id !== user.id}
                      className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      title="Adjust user role and permissions"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                      <span>Edit Role</span>
                    </button>

                    {/* Toggle Verify Badge */}
                    <button
                      onClick={() => handleToggleVerify(user)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer shadow-xs ${
                        user.verified
                          ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                      title={user.verified ? 'Revoke verification badge' : 'Grant verified badge'}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{user.verified ? 'Verified' : 'Verify'}</span>
                    </button>

                    {/* Delete User (Cannot delete superadmin) */}
                    {!isSuperAdmin && (
                      <button
                        onClick={() => setUserToDelete(user)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-200 cursor-pointer"
                        title="Remove user account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL 1: Role & Club Member Designation */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Assign Role & Permissions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Managing privileges for <strong className="text-slate-800">{editingUser.name}</strong> ({editingUser.email})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200/50 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Role Selection Options */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                  Select User Role
                </label>

                <div className="grid grid-cols-1 gap-2.5">
                  {/* Option 1: Campus Admin */}
                  <label
                    onClick={() => setSelectedRole('admin')}
                    className={`p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                      selectedRole === 'admin'
                        ? 'border-rose-600 bg-rose-50/60 text-rose-950 ring-2 ring-rose-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="p-2 bg-rose-100 text-rose-700 rounded-xl shrink-0 mt-0.5">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          Campus Administrator (Admin Rights)
                        </span>
                        {selectedRole === 'admin' && (
                          <CheckCircle2 className="w-4 h-4 text-rose-600" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                        Full administrative capabilities: delegate user roles, moderate broadcasts, review student complaints, and manage system permissions.
                      </p>
                    </div>
                  </label>

                  {/* Option 2: Club Member / Representative */}
                  <label
                    onClick={() => setSelectedRole('club')}
                    className={`p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                      selectedRole === 'club'
                        ? 'border-purple-600 bg-purple-50/60 text-purple-950 ring-2 ring-purple-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="p-2 bg-purple-100 text-purple-700 rounded-xl shrink-0 mt-0.5">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          Club Member / Lead Representative
                        </span>
                        {selectedRole === 'club' && (
                          <CheckCircle2 className="w-4 h-4 text-purple-600" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                        Authorizes user to publish official club broadcasts, recruitment forms, workshop links, and verified club announcements.
                      </p>
                    </div>
                  </label>

                  {/* Option 3: Standard Student */}
                  <label
                    onClick={() => setSelectedRole('student')}
                    className={`p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                      selectedRole === 'student'
                        ? 'border-indigo-600 bg-indigo-50/60 text-indigo-950 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="p-2 bg-blue-100 text-blue-700 rounded-xl shrink-0 mt-0.5">
                      <School className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          Student Resident
                        </span>
                        {selectedRole === 'student' && (
                          <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                        Standard verified campus student: post food splits, cab pools, resell textbooks, report lost & found, and submit campus feedback.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Dynamic Club Affiliation Input when 'club' is chosen */}
              {selectedRole === 'club' && (
                <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-2 animate-in fade-in slide-in-from-top-1">
                  <label className="block text-xs font-bold text-purple-950">
                    Designated Club / Organization Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Robotics & AI Society, Cultural Committee, Sports Council"
                    value={clubAffiliationInput}
                    onChange={(e) => setClubAffiliationInput(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-purple-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                    required
                  />
                  <p className="text-[10px] text-purple-700">
                    This official banner will appear next to the user&apos;s name and broadcasts across CampusBuzz.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveRole}
                disabled={isUpdatingRole || (selectedRole === 'club' && !clubAffiliationInput.trim())}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 transition-all cursor-pointer flex items-center gap-2"
              >
                {isUpdatingRole ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm Role Assignment</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Delete Account Confirmation */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-100 rounded-2xl">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Remove User Account
                </h3>
                <p className="text-xs text-slate-500">
                  Confirm permanent deletion
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to remove <strong className="text-slate-900">{userToDelete.name}</strong> ({userToDelete.email})? This action will revoke their campus login session.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={isDeleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-200 transition-all cursor-pointer flex items-center gap-2"
              >
                {isDeleting ? 'Removing...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
