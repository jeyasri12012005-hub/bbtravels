import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Route as RouteIcon, Plus, Search, Pencil, Trash2, Power } from 'lucide-react';
import {
  createRoute,
  deleteRoute,
  listRoutes,
  setRouteStatus,
  updateRoute,
} from '../../services/adminService';
import type { RouteRecord, RouteStatus } from '../../types/admin';
import { AdminModal, AlertBanner, EmptyState, LoadingPanel, StatusBadge } from './AdminShared';

interface RouteFormState {
  from_location: string;
  to_location: string;
  boarding_points_text: string;
  dropping_points_text: string;
  distance_km: string;
  estimated_duration: string;
  base_fare: string;
  status: RouteStatus;
}

const INITIAL_ROUTE_FORM: RouteFormState = {
  from_location: 'Madurai',
  to_location: '',
  boarding_points_text: 'Mattuthavani Omni Bus Stand, Periyar Bus Stand',
  dropping_points_text: '',
  distance_km: '',
  estimated_duration: '',
  base_fare: '850',
  status: 'Active',
};

function parsePointList(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export const AdminRoutesView: React.FC = () => {
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RouteStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<RouteRecord | null>(null);
  const [form, setForm] = useState<RouteFormState>(INITIAL_ROUTE_FORM);

  const loadRoutes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listRoutes();
      setRoutes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load routes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoutes();
  }, [loadRoutes]);

  const filteredRoutes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return routes.filter((route) => {
      const matchesStatus = statusFilter === 'ALL' || route.status === statusFilter;
      const matchesQuery =
        !q ||
        route.from_location.toLowerCase().includes(q) ||
        route.to_location.toLowerCase().includes(q) ||
        route.boarding_points.some((p) => p.toLowerCase().includes(q)) ||
        route.dropping_points.some((p) => p.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [routes, searchQuery, statusFilter]);

  const openAddModal = () => {
    setEditingRoute(null);
    setForm(INITIAL_ROUTE_FORM);
    setModalOpen(true);
  };

  const openEditModal = (route: RouteRecord) => {
    setEditingRoute(route);
    setForm({
      from_location: route.from_location,
      to_location: route.to_location,
      boarding_points_text: route.boarding_points.join(', '),
      dropping_points_text: route.dropping_points.join(', '),
      distance_km: route.distance_km !== null ? String(route.distance_km) : '',
      estimated_duration: route.estimated_duration || '',
      base_fare: String(route.base_fare ?? 850),
      status: route.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.from_location.trim() || !form.to_location.trim()) {
      setError('Origin and Destination locations are required.');
      return;
    }
    if (form.from_location.trim().toLowerCase() === form.to_location.trim().toLowerCase()) {
      setError('Origin and Destination cannot be the same city.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        from_location: form.from_location.trim(),
        to_location: form.to_location.trim(),
        boarding_points: parsePointList(form.boarding_points_text),
        dropping_points: parsePointList(form.dropping_points_text),
        distance_km: form.distance_km.trim() ? Number(form.distance_km) : null,
        estimated_duration: form.estimated_duration.trim(),
        base_fare: Number(form.base_fare) || 850,
        status: form.status,
      };

      if (editingRoute) {
        await updateRoute(editingRoute.id, payload);
        setSuccess(`Updated route ${payload.from_location} → ${payload.to_location}.`);
      } else {
        await createRoute(payload);
        setSuccess(`Created route ${payload.from_location} → ${payload.to_location}.`);
      }
      setModalOpen(false);
      await loadRoutes();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save route.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (route: RouteRecord) => {
    const nextStatus: RouteStatus = route.status === 'Active' ? 'Inactive' : 'Active';
    setError(null);
    setSuccess(null);
    try {
      await setRouteStatus(route.id, nextStatus);
      setSuccess(`${route.from_location} → ${route.to_location} marked ${nextStatus}.`);
      await loadRoutes();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update route status.');
    }
  };

  const handleDelete = async (route: RouteRecord) => {
    setError(null);
    setSuccess(null);
    try {
      await deleteRoute(route.id);
      setSuccess(`Deleted route ${route.from_location} → ${route.to_location}.`);
      await loadRoutes();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete route.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Routes Management</h2>
          <p className="text-xs text-zinc-400">
            Configure city pairs, boarding & dropping points, travel durations, and standard fares.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="self-start sm:self-auto px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Route</span>
        </button>
      </div>

      {error && <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by city, boarding point, or dropping point..."
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | RouteStatus)}
          className="rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-200 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {loading ? (
        <LoadingPanel label="Loading routes..." />
      ) : filteredRoutes.length === 0 ? (
        <EmptyState
          icon={RouteIcon}
          title={routes.length === 0 ? 'No routes configured yet' : 'No matching routes'}
          description={
            routes.length === 0
              ? 'Add routes such as Madurai → Chennai or Madurai → Bengaluru to connect schedules.'
              : 'Try a different search query or filter.'
          }
          action={
            routes.length === 0 ? (
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] text-zinc-950 cursor-pointer"
              >
                Create First Route
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/70 text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4 font-medium">Route</th>
                  <th className="py-3 px-4 font-medium">Boarding Points</th>
                  <th className="py-3 px-4 font-medium">Dropping Points</th>
                  <th className="py-3 px-4 font-medium">Distance / Duration</th>
                  <th className="py-3 px-4 font-medium">Base Fare</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredRoutes.map((route) => (
                  <tr key={route.id} className="hover:bg-zinc-800/40 align-top">
                    <td className="py-3 px-4 font-semibold text-zinc-100 whitespace-nowrap">
                      {route.from_location} → {route.to_location}
                    </td>
                    <td className="py-3 px-4 text-zinc-300 max-w-xs">
                      {route.boarding_points.length > 0 ? route.boarding_points.join(', ') : '—'}
                    </td>
                    <td className="py-3 px-4 text-zinc-300 max-w-xs">
                      {route.dropping_points.length > 0 ? route.dropping_points.join(', ') : '—'}
                    </td>
                    <td className="py-3 px-4 text-zinc-300 whitespace-nowrap tabular-nums">
                      {route.distance_km ? `${route.distance_km} km` : '—'}
                      {route.estimated_duration ? ` · ${route.estimated_duration}` : ''}
                    </td>
                    <td className="py-3 px-4 font-medium text-zinc-100 tabular-nums">
                      ₹{Number(route.base_fare || 850).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={route.status} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(route)}
                          title="Edit Route"
                          className="p-1.5 rounded-md text-zinc-400 hover:text-[#E5C158] hover:bg-zinc-800 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(route)}
                          title={route.status === 'Active' ? 'Deactivate Route' : 'Activate Route'}
                          className="p-1.5 rounded-md text-zinc-400 hover:text-amber-300 hover:bg-zinc-800 cursor-pointer"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(route)}
                          title="Delete Route"
                          className="p-1.5 rounded-md text-zinc-400 hover:text-red-400 hover:bg-zinc-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
        title={editingRoute ? 'Edit Route' : 'Add New Route'}
        subtitle="Specify origin, destination, boarding stops, and standard fare."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                From Location *
              </label>
              <input
                type="text"
                required
                value={form.from_location}
                onChange={(e) => setForm({ ...form, from_location: e.target.value })}
                placeholder="e.g. Madurai"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                To Location *
              </label>
              <input
                type="text"
                required
                value={form.to_location}
                onChange={(e) => setForm({ ...form, to_location: e.target.value })}
                placeholder="e.g. Chennai"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Distance (km)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={form.distance_km}
                onChange={(e) => setForm({ ...form, distance_km: e.target.value })}
                placeholder="e.g. 462"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Estimated Duration
              </label>
              <input
                type="text"
                value={form.estimated_duration}
                onChange={(e) => setForm({ ...form, estimated_duration: e.target.value })}
                placeholder="e.g. 7h 30m"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Standard Seat Fare (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.base_fare}
                onChange={(e) => setForm({ ...form, base_fare: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Status *</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as RouteStatus })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Boarding Points (comma-separated)
            </label>
            <textarea
              rows={2}
              value={form.boarding_points_text}
              onChange={(e) => setForm({ ...form, boarding_points_text: e.target.value })}
              placeholder="Mattuthavani Omni Bus Stand, Periyar Bus Stand, Arapalayam"
              className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Dropping Points (comma-separated)
            </label>
            <textarea
              rows={2}
              value={form.dropping_points_text}
              onChange={(e) => setForm({ ...form, dropping_points_text: e.target.value })}
              placeholder="Koyambedu CMBT, Guindy, Tambaram"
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
              {saving ? 'Saving...' : editingRoute ? 'Update Route' : 'Save Route'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default AdminRoutesView;
