import React, { useEffect, useState } from 'react';
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase';
import { adminFromSession, signOutAdmin } from '../../services/adminService';
import type { AdminRoutePath, AdminUserProfile } from '../../types/admin';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminLayout } from './AdminLayout';
import { AdminDashboardView } from './AdminDashboardView';
import { AdminBusesView } from './AdminBusesView';
import { AdminRoutesView } from './AdminRoutesView';
import { AdminSchedulesView } from './AdminSchedulesView';
import { AdminBookingsView } from './AdminBookingsView';
import { AdminCustomersView } from './AdminCustomersView';
import { AdminEnquiriesView } from './AdminEnquiriesView';
import { AdminPackagesView } from './AdminPackagesView';
import { AdminWebsiteContentView } from './AdminWebsiteContentView';
import { AdminSettingsView } from './AdminSettingsView';
import { LoadingPanel } from './AdminShared';

const VALID_ADMIN_PATHS: Set<string> = new Set([
  '/admin/login',
  '/admin/dashboard',
  '/admin/buses',
  '/admin/routes',
  '/admin/schedules',
  '/admin/bookings',
  '/admin/customers',
  '/admin/enquiries',
  '/admin/packages',
  '/admin/website-content',
  '/admin/settings',
]);

export function normalizeAdminPath(pathname: string): AdminRoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/admin';
  if (clean === '/admin') return '/admin/dashboard';
  if (VALID_ADMIN_PATHS.has(clean)) return clean as AdminRoutePath;
  return '/admin/dashboard';
}

interface AdminPortalProps {
  currentPathname: string;
  onNavigateUrl: (path: string, replace?: boolean) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  currentPathname,
  onNavigateUrl,
}) => {
  const [authLoading, setAuthLoading] = useState(true);
  const [adminAuth, setAdminAuth] = useState<{
    email: string;
    profile: AdminUserProfile;
  } | null>(null);

  const resolvedPath = normalizeAdminPath(currentPathname);

  useEffect(() => {
    let isMounted = true;
    const client = getSupabaseClient();

    if (!isSupabaseConfigured || !client) {
      setAdminAuth(null);
      setAuthLoading(false);
      return;
    }

    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await client.auth.getSession();
        if (!isMounted) return;
        setAdminAuth(adminFromSession(session));
      } catch {
        if (!isMounted) return;
        setAdminAuth(null);
      } finally {
        if (isMounted) {
          setAuthLoading(false);
        }
      }
    };

    void initSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setAdminAuth(adminFromSession(session));
      setAuthLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Wait until initial auth session loading finishes before redirecting
  useEffect(() => {
    if (authLoading) return;

    if (!adminAuth && resolvedPath !== '/admin/login') {
      onNavigateUrl('/admin/login', true);
    } else if (
      adminAuth &&
      (currentPathname.replace(/\/+$/, '') === '/admin' || resolvedPath === '/admin/login')
    ) {
      onNavigateUrl('/admin/dashboard', true);
    }
  }, [authLoading, adminAuth, resolvedPath, currentPathname, onNavigateUrl]);

  const handleLoginSuccess = (admin: { email: string; profile: AdminUserProfile }) => {
    setAdminAuth(admin);
    setAuthLoading(false);
    onNavigateUrl('/admin/dashboard', true);
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setAdminAuth(null);
    onNavigateUrl('/admin/login', true);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#090B0A] flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <LoadingPanel label="Verifying BB Travels admin session..." />
        </div>
      </div>
    );
  }

  if (!adminAuth || resolvedPath === '/admin/login') {
    return (
      <AdminLoginPage
        onLoginSuccess={handleLoginSuccess}
        onReturnToWebsite={() => onNavigateUrl('/')}
      />
    );
  }

  const renderSection = () => {
    switch (resolvedPath) {
      case '/admin/buses':
        return <AdminBusesView />;
      case '/admin/routes':
        return <AdminRoutesView />;
      case '/admin/schedules':
        return <AdminSchedulesView />;
      case '/admin/bookings':
        return <AdminBookingsView />;
      case '/admin/customers':
        return <AdminCustomersView />;
      case '/admin/enquiries':
        return <AdminEnquiriesView />;
      case '/admin/packages':
        return <AdminPackagesView />;
      case '/admin/website-content':
        return <AdminWebsiteContentView />;
      case '/admin/settings':
        return (
          <AdminSettingsView
            adminEmail={adminAuth.email}
            adminProfile={adminAuth.profile}
            onLogout={handleLogout}
          />
        );
      case '/admin/dashboard':
      default:
        return <AdminDashboardView onNavigate={(p) => onNavigateUrl(p)} />;
    }
  };

  return (
    <AdminLayout
      currentPath={resolvedPath}
      adminEmail={adminAuth.email}
      adminProfile={adminAuth.profile}
      onNavigate={(p) => onNavigateUrl(p)}
      onLogout={handleLogout}
      onOpenPublicSite={() => onNavigateUrl('/')}
    >
      {renderSection()}
    </AdminLayout>
  );
};

export default AdminPortal;
