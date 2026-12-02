import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { CalendarClock, Plus, Search, Pencil, Ban } from 'lucide-react';
import {
  createSchedule,
  listBuses,
  listRoutes,
  listSchedules,
  setScheduleStatus,
  updateSchedule,
} from '../../services/adminService';
import type { BusRecord, RouteRecord, ScheduleRecord, ScheduleStatus } from '../../types/admin';
import { AdminModal, AlertBanner, EmptyState, LoadingPanel, StatusBadge } from './AdminShared';

interface ScheduleFormState {
  bus_id: string;
  route_id: string;
  travel_date: string;
  departure_time: string;
  arrival_time: string;
  fare_override: string;
  status: ScheduleStatus;
  notes: string;
}

const INITIAL_SCHEDULE_FORM: ScheduleFormState = {
  bus_id: '',
  route_id: '',
  travel_date: new Date().toISOString().slice(0, 10),
  departure_time: '21:30',
  arrival_time: '05:30',
  fare_override: '',
  status: 'Scheduled',
  notes: '',
};

export const AdminSchedulesView: React.FC = () => {
  const [schedules, setSchedules] = useState<ScheduleRecord[]>([]);
  const [buses, setBuses] = useState<BusRecord[]>([]);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ScheduleStatus>('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduleRecord | null>(null);
  const [form, setForm] = useState<ScheduleFormState>(INITIAL_SCHEDULE_FORM);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [scheduleData, busData, routeData] = await Promise.all([
        listSchedules(),
        listBuses(),
        listRoutes(),
      ]);
      setSchedules(scheduleData);
      setBuses(busData);
      setRoutes(routeData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load schedules.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredSchedules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return schedules.filter((sch) => {
      const matchesStatus = statusFilter === 'ALL' || sch.status === statusFilter;
      const matchesDate = !dateFilter || sch.travel_date === dateFilter;
      const busText = sch.bus ? `${sch.bus.bus_name} ${sch.bus.bus_number}`.toLowerCase() : '';
      const routeText = sch.route
        ? `${sch.route.from_location} ${sch.route.to_location}`.toLowerCase()
        : '';
      const matchesQuery = !q || busText.includes(q) || routeText.includes(q);
      return matchesStatus && matchesDate && matchesQuery;
    });
  }, [schedules, searchQuery, statusFilter, dateFilter]);

  const activeBuses = buses.filter((b) => b.status === 'Active');
  const activeRoutes = routes.filter((r) => r.status === 'Active');

  const openAddModal = () => {
    setEditingSchedule(null);
    setForm({
      ...INITIAL_SCHEDULE_FORM,
      bus_id: activeBuses[0]?.id || buses[0]?.id || '',
      route_id: activeRoutes[0]?.id || routes[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (sch: ScheduleRecord) => {
    setEditingSchedule(sch);
    setForm({
      bus_id: sch.bus_id,
      route_id: sch.route_id,
      travel_date: sch.travel_date,
      departure_time: sch.departure_time.slice(0, 5),
      arrival_time: sch.arrival_time.slice(0, 5),
      fare_override: sch.fare_override !== null ? String(sch.fare_override) : '',
      status: sch.status,
      notes: sch.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.bus_id || !form.route_id) {
      setError('Please select both a Bus and a Route before creating a schedule.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        bus_id: form.bus_id,
        route_id: form.route_id,
        travel_date: form.travel_date,
        departure_time: form.departure_time,
        arrival_time: form.arrival_time,
        fare_override: form.fare_override.trim() ? Number(form.fare_override) : null,
        status: form.status,
        notes: form.notes.trim(),
      };

      if (editingSchedule) {
        await updateSchedule(editingSchedule.id, payload);
        setSuccess('Updated trip schedule.');
      } else {
        await createSchedule(payload);
        setSuccess('Created new trip schedule.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelSchedule = async (sch: ScheduleRecord) => {
    setError(null);
    setSuccess(null);
    try {
      const nextStatus: ScheduleStatus = sch.status === 'Cancelled' ? 'Scheduled' : 'Cancelled';
      await setScheduleStatus(sch.id, nextStatus);
      setSuccess(`Schedule marked as ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update schedule status.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Schedules & Trips Management</h2>
          <p className="text-xs text-zinc-400">
            Assign BB Travels buses to routes, set departure times, and track real-time available seats.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          disabled={buses.length === 0 || routes.length === 0}
          className="self-start sm:self-auto px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] disabled:opacity-50 text-zinc-950 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Schedule</span>
        </button>
      </div>

      {buses.length === 0 || routes.length === 0 ? (
        <AlertBanner
          type="error"
          message="Add at least one Bus and one Route first before creating trip schedules."
        />
      ) : null}

      {error && <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="relative sm:col-span-6">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by bus name, bus number, or route..."
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-200 tabular-nums focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ScheduleStatus)}
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-200 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Departed">Departed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingPanel label="Loading schedules..." />
      ) : filteredSchedules.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={schedules.length === 0 ? 'No schedules created yet' : 'No matching schedules'}
          description={
            schedules.length === 0
              ? 'Connect a bus and route with a travel date to publish departure times.'
              : 'Clear your date or status filters to see all schedules.'
          }
        />
      ) : (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/70 text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4 font-medium">Travel Date</th>
                  <th className="py-3 px-4 font-medium">Bus</th>
                  <th className="py-3 px-4 font-medium">Route</th>
                  <th className="py-3 px-4 font-medium">Timing</th>
                  <th className="py-3 px-4 font-medium">Available Seats</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredSchedules.map((sch) => (
                  <tr key={sch.id} className="hover:bg-zinc-800/40">
                    <td className="py-3 px-4 font-medium text-zinc-100 tabular-nums">
                      {sch.travel_date}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-zinc-100">
                        {sch.bus?.bus_name || 'Assigned Bus'}
                      </div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">
                        {sch.bus?.bus_number || '—'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-zinc-200">
                      {sch.route ? `${sch.route.from_location} → ${sch.route.to_location}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-zinc-300 tabular-nums">
                      {sch.departure_time.slice(0, 5)} – {sch.arrival_time.slice(0, 5)}
                    </td>
                    <td className="py-3 px-4 text-zinc-200 tabular-nums">
                      <span className="font-semibold text-zinc-100">
                        {sch.available_seats ?? sch.bus?.seat_capacity ?? 20}
                      </span>
                      <span className="text-zinc-500">
                        {' '}
                        / {sch.bus?.seat_capacity ?? 20}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={sch.status} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(sch)}
                          title="Edit Schedule"
                          className="p-1.5 rounded-md text-zinc-400 hover:text-[#E5C158] hover:bg-zinc-800 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancelSchedule(sch)}
                          title={
                            sch.status === 'Cancelled' ? 'Restore Schedule' : 'Cancel Schedule'
                          }
                          className="p-1.5 rounded-md text-zinc-400 hover:text-red-400 hover:bg-zinc-800 cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editingSchedule ? 'Edit Bus Schedule' : 'Create Trip Schedule'}
        subtitle="Select a coach, operating route, and departure/arrival schedule."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Bus *</label>
              <select
                required
                value={form.bus_id}
                onChange={(e) => setForm({ ...form, bus_id: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="">Select Bus</option>
                {buses.map((bus) => (
                  <option key={bus.id} value={bus.id}>
                    {bus.bus_name} ({bus.bus_number} · {bus.seat_capacity} seats)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Route *</label>
              <select
                required
                value={form.route_id}
                onChange={(e) => setForm({ ...form, route_id: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="">Select Route</option>
                {routes.map((route) => (
                  <option key={route.id} value={route.id}>
                    {route.from_location} → {route.to_location}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Travel Date *
              </label>
              <input
                type="date"
                required
                value={form.travel_date}
                onChange={(e) => setForm({ ...form, travel_date: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Status *</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ScheduleStatus })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Departed">Departed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Departure Time *
              </label>
              <input
                type="time"
                required
                value={form.departure_time}
                onChange={(e) => setForm({ ...form, departure_time: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Arrival Time *
              </label>
              <input
                type="time"
                required
                value={form.arrival_time}
                onChange={(e) => setForm({ ...form, arrival_time: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Custom Fare (₹ optional)
              </label>
              <input
                type="number"
                min={0}
                value={form.fare_override}
                onChange={(e) => setForm({ ...form, fare_override: e.target.value })}
                placeholder="Uses route default fare if empty"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional crew or platform notes..."
              className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : editingSchedule ? 'Update Schedule' : 'Create Schedule'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default AdminSchedulesView;
