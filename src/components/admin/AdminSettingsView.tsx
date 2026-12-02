import React, { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, KeyRound, Save, LogOut } from 'lucide-react';
import {
  listWebsiteContent,
  updateAdminPassword,
  upsertWebsiteContent,
} from '../../services/adminService';
import type { AdminUserProfile } from '../../types/admin';
import { AlertBanner } from './AdminShared';

interface AdminSettingsViewProps {
  adminEmail: string;
  adminProfile: AdminUserProfile;
  onLogout: () => Promise<void>;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({
  adminEmail,
  adminProfile,
  onLogout,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [defaultFare, setDefaultFare] = useState('850');
  const [gstPercent, setGstPercent] = useState('5');
  const [bookingPaused, setBookingPaused] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      const items = await listWebsiteContent();
      const settingsRow = items.find((item) => item.section_key === 'settings');
      if (settingsRow?.metadata) {
        const md = settingsRow.metadata as Record<string, unknown>;
        if (md.defaultFare !== undefined) setDefaultFare(String(md.defaultFare));
        if (md.gstPercent !== undefined) setGstPercent(String(md.gstPercent));
        if (md.bookingPaused !== undefined) setBookingPaused(Boolean(md.bookingPaused));
      }
    } catch {
      // Uses defaults until saved
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await updateAdminPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Admin account password updated via Supabase Authentication.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSaveOperationalSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSavingConfig(true);
    try {
      await upsertWebsiteContent('settings', {
        title: 'BB Travels Operational Settings',
        subtitle: 'System Configuration',
        body: '',
        cta_label: '',
        image_url: '',
        metadata: {
          defaultFare: Number(defaultFare) || 850,
          gstPercent: Number(gstPercent) || 5,
          bookingPaused,
        },
        is_active: true,
      });
      setSuccess('Operational booking configuration saved to Supabase.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save configuration.');
    } finally {
      setSavingConfig(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-bold text-zinc-100">Admin Settings & Security</h2>
        <p className="text-xs text-zinc-400">
          Manage your BB Travels administrator account credentials and operational defaults.
        </p>
      </div>

      {error && <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      {/* Admin Profile Overview */}
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[#D4AF37] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-100">
                {adminProfile.full_name || 'BB Travels Administrator'}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">{adminEmail}</p>
              <span className="inline-block mt-2 px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-800 border border-zinc-700 text-[#E5C158] uppercase">
                Role: {adminProfile.role}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="self-start sm:self-auto px-4 py-2 rounded-lg text-xs font-medium text-red-300 bg-red-950/40 hover:bg-red-950/70 border border-red-900/60 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout Session</span>
          </button>
        </div>
      </div>

      {/* Password Update */}
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
        <div className="flex items-center gap-2 pb-3 mb-4 border-b border-zinc-800">
          <KeyRound className="w-4 h-4 text-[#D4AF37]" />
          <h3 className="text-sm font-bold text-zinc-100">Change Admin Password</h3>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 disabled:opacity-50 cursor-pointer"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      {/* Operational Configuration */}
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
        <div className="pb-3 mb-4 border-b border-zinc-800">
          <h3 className="text-sm font-bold text-zinc-100">Reservation & Fare Configuration</h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Applies default seat pricing and GST rates used across the public booking system.
          </p>
        </div>

        <form onSubmit={handleSaveOperationalSettings} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Default Seat Fare (₹)
              </label>
              <input
                type="number"
                min={0}
                value={defaultFare}
                onChange={(e) => setDefaultFare(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                GST Percentage (%)
              </label>
              <input
                type="number"
                min={0}
                max={28}
                value={gstPercent}
                onChange={(e) => setGstPercent(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={bookingPaused}
              onChange={(e) => setBookingPaused(e.target.checked)}
              className="rounded accent-[#D4AF37]"
            />
            <span>Pause online seat booking temporarily (shows helpline notice on booking page)</span>
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingConfig}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingConfig ? 'Saving...' : 'Save Operational Settings'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSettingsView;
