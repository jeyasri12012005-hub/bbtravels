import React, { useState } from 'react';
import {
  LayoutDashboard,
  Bus,
  Route,
  CalendarClock,
  TicketCheck,
  Users,
  MessageSquareText,
  Package,
  FileEdit,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import type { AdminRoutePath, AdminUserProfile } from '../../types/admin';

interface AdminNavItem {
  path: AdminRoutePath;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/buses', label: 'Buses', icon: Bus },
  { path: '/admin/routes', label: 'Routes', icon: Route },
  { path: '/admin/schedules', label: 'Schedules', icon: CalendarClock },
  { path: '/admin/bookings', label: 'Bookings', icon: TicketCheck },
  { path: '/admin/customers', label: 'Customers', icon: Users },
  { path: '/admin/enquiries', label: 'Enquiries', icon: MessageSquareText },
  { path: '/admin/packages', label: 'Packages', icon: Package },
  { path: '/admin/website-content', label: 'Website Content', icon: FileEdit },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
];

interface AdminLayoutProps {
  currentPath: AdminRoutePath;
  adminEmail: string;
  adminProfile: AdminUserProfile;
  onNavigate: (path: AdminRoutePath) => void;
  onLogout: () => Promise<void>;
  onOpenPublicSite: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentPath,
  adminEmail,
  adminProfile,
  onNavigate,
  onLogout,
  onOpenPublicSite,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const activeNav =
    ADMIN_NAV_ITEMS.find((item) => item.path === currentPath) || ADMIN_NAV_ITEMS[0];

  const handleNavClick = (path: AdminRoutePath) => {
    onNavigate(path);
    setMobileMenuOpen(false);
  };

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-800">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#D4AF37] text-zinc-950 flex items-center justify-center shrink-0">
            <Bus className="w-4 h-4" />
          </div>
          <div>
            <span className="text-sm font-bold text-zinc-100 block leading-tight">
              BB TRAVELS
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              Admin Console
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNavClick(item.path)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                isActive
                  ? 'bg-zinc-800 text-[#E5C158] border border-zinc-700'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Footer Actions */}
      <div className="p-3 border-t border-zinc-800 space-y-2 shrink-0">
        <div className="px-2.5 py-2 rounded-lg bg-zinc-900 border border-zinc-800">
          <div className="text-xs font-medium text-zinc-200 truncate">
            {adminProfile.full_name || 'Administrator'}
          </div>
          <div className="text-[11px] text-zinc-400 truncate">{adminEmail}</div>
        </div>

        <button
          type="button"
          onClick={onOpenPublicSite}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>View Public Website</span>
        </button>

        <button
          type="button"
          onClick={handleLogoutClick}
          disabled={loggingOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-300 bg-red-950/30 hover:bg-red-950/60 border border-red-900/50 transition cursor-pointer disabled:opacity-50"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{loggingOut ? 'Signing out...' : 'Logout'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090B0A] text-zinc-100 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-64 max-w-[85vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-zinc-950/95 border-b border-zinc-800 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-zinc-800 text-zinc-300 hover:bg-zinc-900 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-zinc-100 truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-block text-xs text-zinc-400">
              {adminEmail}
            </span>
            <button
              type="button"
              onClick={handleLogoutClick}
              disabled={loggingOut}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 transition flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
