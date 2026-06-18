"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface User {
  _id: string;
  name: string;
  email: string;
  fullName: string;
  description: string;
  experience: string;
  age: number;
  role: string;
  package: string;
  packageStatus: string;
  createdAt: string;
}

interface SiteSettings {
  contactEmail: string;
  contactPhone: string;
  address: string;
  companyName: string;
  supportEmail: string;
}

const packageColors: Record<string, string> = {
  none: 'bg-gray-100 text-gray-600',
  basic: 'bg-slate-100 text-slate-700',
  standard: 'bg-blue-100 text-blue-700',
  premium: 'bg-purple-100 text-purple-700',
};

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  seized: 'bg-red-100 text-red-700',
};

type Tab = 'users' | 'settings';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<Tab>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({
    contactEmail: '',
    contactPhone: '',
    address: '',
    companyName: '',
    supportEmail: '',
  });
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Redirect non-admins
  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (res.ok) setUsers(data.users);
      else showToast(data.error || 'Failed to load users', 'error');
    } catch {
      showToast('Failed to load users', 'error');
    } finally {
      setLoadingUsers(false);
    }
  }, [showToast]);

  const fetchSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      if (res.ok) setSettings(data.settings);
    } catch {
      // ignore
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
      fetchSettings();
    }
  }, [user, fetchUsers, fetchSettings]);

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        showToast(`User "${name}" deleted successfully.`, 'success');
        setUsers((prev) => prev.filter((u) => u._id !== id));
      } else {
        showToast(data.error || 'Failed to delete user', 'error');
      }
    } catch {
      showToast('Failed to delete user', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSeizeRestore = async (id: string, currentStatus: string, name: string) => {
    const newStatus = currentStatus === 'active' ? 'seized' : 'active';
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageStatus: newStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        const msg = newStatus === 'seized'
          ? `Package seized for "${name}".`
          : `Package restored for "${name}".`;
        showToast(msg, newStatus === 'seized' ? 'warning' : 'success');
        setUsers((prev) =>
          prev.map((u) => (u._id === id ? { ...u, packageStatus: newStatus } : u))
        );
      } else {
        showToast(data.error || 'Failed to update package status', 'error');
      }
    } catch {
      showToast('Failed to update package status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Site settings saved successfully!', 'success');
        setSettings(data.settings);
      } else {
        showToast(data.error || 'Failed to save settings', 'error');
      }
    } catch {
      showToast('Failed to save settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.fullName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: users.length,
    basic: users.filter((u) => u.package === 'basic').length,
    standard: users.filter((u) => u.package === 'standard').length,
    premium: users.filter((u) => u.package === 'premium').length,
    seized: users.filter((u) => u.packageStatus === 'seized').length,
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-gradient-to-r from-purple-700 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold">Admin Dashboard</h1>
              <p className="text-purple-200 text-sm mt-0.5">eTenderSync — Control Panel</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
                A
              </div>
              <div>
                <div className="font-semibold text-sm">Administrator</div>
                <div className="text-purple-200 text-xs">{user.email}</div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
            {[
              { label: 'Total Users', value: stats.total, color: 'bg-white/10' },
              { label: 'Basic', value: stats.basic, color: 'bg-slate-500/30' },
              { label: 'Standard', value: stats.standard, color: 'bg-blue-500/30' },
              { label: 'Premium', value: stats.premium, color: 'bg-purple-500/30' },
              { label: 'Seized', value: stats.seized, color: 'bg-red-500/30' },
            ].map((s) => (
              <div key={s.label} className={`${s.color} rounded-xl p-3 text-center`}>
                <div className="text-2xl font-extrabold">{s.value}</div>
                <div className="text-xs text-purple-200 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex border-b border-gray-200 bg-white rounded-b-xl shadow-sm overflow-hidden">
          {([
            { key: 'users', label: '👥 Users', icon: '👥' },
            { key: 'settings', label: '⚙️ Site Settings', icon: '⚙️' },
          ] as { key: Tab; label: string; icon: string }[]).map((tab) => (
            <button
              key={tab.key}
              id={`admin-tab-${tab.key}`}
              onClick={() => setActiveTab(tab.key)}
              className={`px-6 py-4 text-sm font-semibold transition-all border-b-2 ${
                activeTab === tab.key
                  ? 'border-purple-600 text-purple-700 bg-purple-50'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="py-6">
            {/* Search */}
            <div className="flex items-center gap-3 mb-6">
              <div className="relative flex-1 max-w-md">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  id="admin-search"
                  type="text"
                  placeholder="Search users by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 text-sm"
                />
              </div>
              <button
                onClick={fetchUsers}
                className="px-4 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition-colors"
              >
                Refresh
              </button>
            </div>

            {loadingUsers ? (
              <div className="flex justify-center py-16">
                <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="font-medium">No users found</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        {['User', 'Email', 'Age / Experience', 'Package', 'Status', 'Joined', 'Actions'].map((h) => (
                          <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {filteredUsers.map((u) => (
                        <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                                {u.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900">{u.name}</div>
                                {u.fullName && <div className="text-xs text-gray-400">{u.fullName}</div>}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-600">{u.email}</td>
                          <td className="px-4 py-3 text-gray-500 text-xs">
                            {u.age ? `Age: ${u.age}` : '—'}
                            {u.experience && <div className="mt-0.5">{u.experience}</div>}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${packageColors[u.package] || packageColors.none}`}>
                              {u.package.charAt(0).toUpperCase() + u.package.slice(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[u.packageStatus] || statusColors.active}`}>
                              {u.packageStatus === 'seized' ? '🔒 Seized' : '✓ Active'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-400 text-xs">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {u.package !== 'none' && (
                                <button
                                  onClick={() => handleSeizeRestore(u._id, u.packageStatus, u.name)}
                                  disabled={updatingId === u._id}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 ${
                                    u.packageStatus === 'active'
                                      ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                      : 'bg-green-100 text-green-700 hover:bg-green-200'
                                  }`}
                                >
                                  {updatingId === u._id ? '...' : u.packageStatus === 'active' ? 'Seize' : 'Restore'}
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteUser(u._id, u.name)}
                                disabled={deletingId === u._id}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-700 hover:bg-red-200 transition-all disabled:opacity-50"
                              >
                                {deletingId === u._id ? '...' : 'Delete'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
                  Showing {filteredUsers.length} of {users.length} users
                </div>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="py-6 max-w-2xl">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Website Contact Information</h2>
              {loadingSettings ? (
                <div className="flex justify-center py-8">
                  <div className="w-7 h-7 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <div>
                    <label htmlFor="settings-company" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Company Name
                    </label>
                    <input
                      id="settings-company"
                      type="text"
                      value={settings.companyName}
                      onChange={(e) => setSettings((p) => ({ ...p, companyName: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-contact-email" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Contact Email
                    </label>
                    <input
                      id="settings-contact-email"
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) => setSettings((p) => ({ ...p, contactEmail: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-support-email" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Support Email
                    </label>
                    <input
                      id="settings-support-email"
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) => setSettings((p) => ({ ...p, supportEmail: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-phone" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Contact Phone
                    </label>
                    <input
                      id="settings-phone"
                      type="text"
                      value={settings.contactPhone}
                      onChange={(e) => setSettings((p) => ({ ...p, contactPhone: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-address" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Address
                    </label>
                    <input
                      id="settings-address"
                      type="text"
                      value={settings.address}
                      onChange={(e) => setSettings((p) => ({ ...p, address: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 text-sm"
                    />
                  </div>
                  <button
                    id="save-settings-btn"
                    type="submit"
                    disabled={savingSettings}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all disabled:opacity-60 mt-2"
                  >
                    {savingSettings ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Saving...
                      </span>
                    ) : (
                      'Save Settings'
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
