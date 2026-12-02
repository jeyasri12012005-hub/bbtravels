import React, { useEffect, useState, useCallback } from 'react';
import {
  Bus,
  Route,
  CalendarClock,
  TicketCheck,
  Clock,
  CheckCircle2,
  Users,
  MessageSquareText,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { fetchDashboardOverview } from '../../services/adminService';
import type {
  AdminRoutePath,
  BookingRecord,
  DashboardStats,
  EnquiryRecord,
  ScheduleRecord,
} from '../../types/admin';
import { AlertBanner, EmptyState, LoadingPanel, StatusBadge } from './AdminShared';

interface AdminDashboardViewProps {
  onNavigate: (path: AdminRoutePath) => void;
}

const EMPTY_STATS: DashboardStats = {
  totalBuses: 0,
  activeRoutes: 0,
  todaysSchedules: 0,
  totalBookings: 0,
  pendingBookings: 0,
  confirmedBookings: 0,
  totalCustomers: 0,
  newEnquiries: 0,
};

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<EnquiryRecord[]>([]);
  const [upcomingSchedules, setUpcomingSchedules] = useState<ScheduleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardOverview();
      setStats(data.stats);
      setRecentBookings(data.recentBookings);
      setRecentEnquiries(data.recentEnquiries);
      setUpcomingSchedules(data.upcomingSchedules);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load dashboard metrics. Ensure Supabase tables are created.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const kpiCards: Array<{
    label: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    target: AdminRoutePath;
  }> = [
    { label: 'Total Buses', value: stats.totalBuses, icon: Bus, target: '/admin/buses' },
    { label: 'Active Routes', value: stats.activeRoutes, icon: Route, target: '/admin/routes' },
    {
      label: "Today's Schedules",
      value: stats.todaysSchedules,
      icon: CalendarClock,
      target: '/admin/schedules',
    },
    {
      label: 'Total Bookings',
      value: stats.totalBookings,
      icon: TicketCheck,
      target: '/admin/bookings',
    },
    {
      label: 'Pending Bookings',
      value: stats.pendingBookings,
      icon: Clock,
      target: '/admin/bookings',
    },
    {
      label: 'Confirmed Bookings',
      value: stats.confirmedBookings,
      icon: CheckCircle2,
      target: '/admin/bookings',
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers,
      icon: Users,
      target: '/admin/customers',
    },
    {
      label: 'New Enquiries',
      value: stats.newEnquiries,
      icon: MessageSquareText,
      target: '/admin/enquiries',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">BB Travels Operations Overview</h2>
          <p className="text-xs text-zinc-400">
            Live database metrics across fleet, schedules, reservations, and customer enquiries.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="self-start sm:self-auto px-3 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />}

      {/* 8 Real KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="text-left rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 p-4 transition cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-zinc-400">{card.label}</span>
                <Icon className="w-4 h-4 text-[#D4AF37] shrink-0" />
              </div>
              <div className="text-2xl font-bold text-zinc-100 tabular-nums">
                {loading ? '—' : card.value}
              </div>
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingPanel label="Fetching live activity from Supabase..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Bookings */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="px-4 py-3.5 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">Recent Bookings</h3>
              <button
                type="button"
                onClick={() => onNavigate('/admin/bookings')}
                className="text-xs text-[#E5C158] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {recentBookings.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={TicketCheck}
                  title="No bookings yet"
                  description="Customer ticket bookings will appear here once reservations are recorded."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-950/60 text-zinc-400 border-b border-zinc-800">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Passenger</th>
                      <th className="py-2.5 px-4 font-medium">Route</th>
                      <th className="py-2.5 px-4 font-medium">Amount</th>
                      <th className="py-2.5 px-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {recentBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-zinc-800/40">
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-zinc-100">{booking.customer_name}</div>
                          <div className="text-[11px] text-zinc-400 tabular-nums">
                            {booking.booking_code}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-zinc-300">
                          <div>{booking.route_label}</div>
                          <div className="text-[11px] text-zinc-500 tabular-nums">
                            {booking.travel_date}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 font-medium text-zinc-100 tabular-nums">
                          ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-4">
                          <StatusBadge status={booking.booking_status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Enquiries */}
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="px-4 py-3.5 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">Recent Enquiries</h3>
              <button
                type="button"
                onClick={() => onNavigate('/admin/enquiries')}
                className="text-xs text-[#E5C158] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {recentEnquiries.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={MessageSquareText}
                  title="No enquiries yet"
                  description="Customer inquiries submitted from the website will appear here."
                />
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/70">
                {recentEnquiries.map((item) => (
                  <div key={item.id} className="p-4 hover:bg-zinc-800/30 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-100">{item.name}</span>
                        <span className="text-[11px] text-zinc-400 tabular-nums">{item.phone}</span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{item.message}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Schedules */}
          <div className="lg:col-span-2 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="px-4 py-3.5 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">Upcoming Bus Schedules</h3>
              <button
                type="button"
                onClick={() => onNavigate('/admin/schedules')}
                className="text-xs text-[#E5C158] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Manage Schedules</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {upcomingSchedules.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={CalendarClock}
                  title="No upcoming schedules"
                  description="Create bus schedules in the Schedules section to manage departures and seat availability."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-950/60 text-zinc-400 border-b border-zinc-800">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Travel Date</th>
                      <th className="py-2.5 px-4 font-medium">Bus</th>
                      <th className="py-2.5 px-4 font-medium">Route</th>
                      <th className="py-2.5 px-4 font-medium">Departure / Arrival</th>
                      <th className="py-2.5 px-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {upcomingSchedules.map((sch) => (
                      <tr key={sch.id} className="hover:bg-zinc-800/40">
                        <td className="py-2.5 px-4 font-medium text-zinc-100 tabular-nums">
                          {sch.travel_date}
                        </td>
                        <td className="py-2.5 px-4 text-zinc-300">
                          {sch.bus ? `${sch.bus.bus_name} (${sch.bus.bus_number})` : '—'}
                        </td>
                        <td className="py-2.5 px-4 text-zinc-300">
                          {sch.route ? `${sch.route.from_location} → ${sch.route.to_location}` : '—'}
                        </td>
                        <td className="py-2.5 px-4 text-zinc-300 tabular-nums">
                          {sch.departure_time.slice(0, 5)} – {sch.arrival_time.slice(0, 5)}
                        </td>
                        <td className="py-2.5 px-4">
                          <StatusBadge status={sch.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardView;
