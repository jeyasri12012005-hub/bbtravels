import React, { useState } from 'react';
import { Bus, Lock, Mail, Eye, EyeOff, ArrowLeft, AlertTriangle, Loader2 } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { signInAdminWithEmail } from '../../services/adminService';
import type { AdminUserProfile } from '../../types/admin';

interface AdminLoginPageProps {
  onLoginSuccess: (admin: { email: string; profile: AdminUserProfile }) => void;
  onReturnToWebsite: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onLoginSuccess,
  onReturnToWebsite,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setError(null);

    if (!isSupabaseConfigured) {
      setError(
        'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) must be configured before logging in.'
      );
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both your Admin Email and Password.');
      return;
    }

    setLoading(true);
    try {
      const admin = await signInAdminWithEmail(email, password);
      onLoginSuccess(admin);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0C0B] text-zinc-100 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        {/* Back to Public Site */}
        <div>
          <button
            type="button"
            onClick={onReturnToWebsite}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#D4AF37] transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to BB Travels Website</span>
          </button>
        </div>

        {/* Login Card */}
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3 pb-6 mb-6 border-b border-zinc-800">
            <div className="w-10 h-10 rounded-lg bg-[#D4AF37] text-zinc-950 flex items-center justify-center shrink-0">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-100 tracking-tight">
                BB TRAVELS Admin Panel
              </h1>
              <p className="text-xs text-zinc-400">Authorized operations & reservation control</p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-5 rounded-lg border border-amber-700/60 bg-amber-950/50 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-100">Supabase Configuration Required</p>
                <p className="mt-1 text-amber-200/90 leading-relaxed">
                  Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your environment
                  variables to enable Admin authentication.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-700/60 bg-red-950/60 p-3 text-xs text-red-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bbtravels.com"
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] py-2 pl-9 pr-10 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-2 text-zinc-500 hover:text-zinc-300 p-0.5 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !isSupabaseConfigured}
              className="w-full mt-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Signing in...' : 'Login to Admin Dashboard'}</span>
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-zinc-500">
          BB Travels · South Veli Street, Madurai - 1 · Secured via Supabase Auth
        </p>
      </div>
    </div>
  );
};

export default AdminLoginPage;
