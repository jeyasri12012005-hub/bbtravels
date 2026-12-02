import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Bus, Plus, Search, Pencil, Trash2, Eye, Power } from 'lucide-react';
import {
  createBus,
  deleteBus,
  listBuses,
  setBusStatus,
  updateBus,
} from '../../services/adminService';
import type { BusRecord, BusStatus } from '../../types/admin';
import { AdminModal, AlertBanner, EmptyState, LoadingPanel, StatusBadge } from './AdminShared';

interface BusFormState {
  bus_name: string;
  bus_number: string;
  bus_type: string;
  seat_capacity: string;
  registration_number: string;
  status: BusStatus;
  notes: string;
}

const INITIAL_BUS_FORM: BusFormState = {
  bus_name: '',
  bus_number: '',
  bus_type: '2+1 Luxury AC Recliner',
  seat_capacity: '20',
  registration_number: '',
  status: 'Active',
  notes: '',
};

const BUS_TYPES = [
  '2+1 Luxury AC Recliner',
  'AC Multi-Axle Semi-Sleeper',
  'AC Sleeper (2+1)',
  'Executive AC Seater',
];

export const AdminBusesView: React.FC = () => {
  const [buses, setBuses] = useState<BusRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BusStatus>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState<BusRecord | null>(null);
  const [viewingBus, setViewingBus] = useState<BusRecord | null>(null);
  const [form, setForm] = useState<BusFormState>(INITIAL_BUS_FORM);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listBuses();
      setBuses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load buses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredBuses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return buses.filter((bus) => {
      const matchesStatus = statusFilter === 'ALL' || bus.status === statusFilter;
      const matchesQuery =
        !q ||
        bus.bus_name.toLowerCase().includes(q) ||
        bus.bus_number.toLowerCase().includes(q) ||
        bus.registration_number.toLowerCase().includes(q) ||
        bus.bus_type.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [buses, searchQuery, statusFilter]);

  const openAddModal = () => {
    setEditingBus(null);
    setForm(INITIAL_BUS_FORM);
    setModalOpen(true);
  };

  const openEditModal = (bus: BusRecord) => {
    setEditingBus(bus);
    setForm({
      bus_name: bus.bus_name,
      bus_number: bus.bus_number,
      bus_type: bus.bus_type,
      seat_capacity: String(bus.seat_capacity),
      registration_number: bus.registration_number,
      status: bus.status,
      notes: bus.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const capacityNum = Number(form.seat_capacity);
    if (!form.bus_name.trim() || !form.bus_number.trim() || !form.registration_number.trim()) {
      setError('Bus Name, Bus Number, and Registration Number are required.');
      return;
    }
    if (!Number.isInteger(capacityNum) || capacityNum <= 0) {
      setError('Seat capacity must be a positive whole number.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        bus_name: form.bus_name.trim(),
        bus_number: form.bus_number.trim().toUpperCase(),
        bus_type: form.bus_type.trim(),
        seat_capacity: capacityNum,
        registration_number: form.registration_number.trim().toUpperCase(),
        status: form.status,
        notes: form.notes.trim(),
      };

      if (editingBus) {
        await updateBus(editingBus.id, payload);
        setSuccess(`Updated bus "${payload.bus_name}".`);
      } else {
        await createBus(payload);
        setSuccess(`Added bus "${payload.bus_name}".`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save bus record.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (bus: BusRecord) => {
    const nextStatus: BusStatus = bus.status === 'Active' ? 'Inactive' : 'Active';
    setError(null);
    setSuccess(null);
    try {
      await setBusStatus(bus.id, nextStatus);
      setSuccess(`${bus.bus_name} marked as ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update bus status.');
    }
  };

  const handleDelete = async (bus: BusRecord) => {
    setError(null);
    setSuccess(null);
    try {
      await deleteBus(bus.id);
      setSuccess(`Deleted bus "${bus.bus_name}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete bus.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Fleet & Buses Management</h2>
          <p className="text-xs text-zinc-400">
            Manage BB Travels coaches, seat capacities, registration records, and active fleet status.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="self-start sm:self-auto px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Bus</span>
        </button>
      </div>

      {error && <AlertBanner type="error" message={error} onDismiss={() => setError(null)} />}
      {success && (
        <AlertBanner type="success" message={success} onDismiss={() => setSuccess(null)} />
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by bus name, number, type, or registration..."
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | BusStatus)}
          className="rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-200 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Table / Empty State */}
      {loading ? (
        <LoadingPanel label="Loading fleet records..." />
      ) : filteredBuses.length === 0 ? (
        <EmptyState
          icon={Bus}
          title={buses.length === 0 ? 'No buses added yet' : 'No matching buses found'}
          description={
            buses.length === 0
              ? 'Add your first BB Travels coach to begin creating routes and departure schedules.'
              : 'Adjust your search term or status filter to view fleet records.'
          }
          action={
            buses.length === 0 ? (
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] text-zinc-950 cursor-pointer"
              >
                Add First Bus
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
                  <th className="py-3 px-4 font-medium">Bus Name & Number</th>
                  <th className="py-3 px-4 font-medium">Coach Type</th>
                  <th className="py-3 px-4 font-medium">Registration No.</th>
                  <th className="py-3 px-4 font-medium">Capacity</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredBuses.map((bus) => (
                  <tr key={bus.id} className="hover:bg-zinc-800/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-zinc-100">{bus.bus_name}</div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">{bus.bus_number}</div>
                    </td>
                    <td className="py-3 px-4 text-zinc-300">{bus.bus_type}</td>
                    <td className="py-3 px-4 text-zinc-300 font-mono tabular-nums">
                      {bus.registration_number}
                    </td>
                    <td className="py-3 px-4 text-zinc-200 tabular-nums">
                      {bus.seat_capacity} seats
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={bus.status} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingBus(bus)}
                          title="View Details"
                          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(bus)}
                          title="Edit Bus"
                          className="p-1.5 rounded-md text-zinc-400 hover:text-[#E5C158] hover:bg-zinc-800 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(bus)}
                          title={bus.status === 'Active' ? 'Deactivate Bus' : 'Activate Bus'}
                          className="p-1.5 rounded-md text-zinc-400 hover:text-amber-300 hover:bg-zinc-800 cursor-pointer"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(bus)}
                          title="Delete Bus"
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

      {/* Add / Edit Modal */}
      <AdminModal
        open={modalOpen}
        title={editingBus ? 'Edit Bus Details' : 'Add New Bus'}
        subtitle="Configure BB Travels vehicle details and seating capacity."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Bus Name *
              </label>
              <input
                type="text"
                required
                value={form.bus_name}
                onChange={(e) => setForm({ ...form, bus_name: e.target.value })}
                placeholder="e.g. BB Travels Royal Coach 01"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Bus Number *
              </label>
              <input
                type="text"
                required
                value={form.bus_number}
                onChange={(e) => setForm({ ...form, bus_number: e.target.value })}
                placeholder="e.g. BB-01"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Bus Type *
              </label>
              <select
                value={form.bus_type}
                onChange={(e) => setForm({ ...form, bus_type: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              >
                {BUS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Seat Capacity *
              </label>
              <input
                type="number"
                min={1}
                max={100}
                required
                value={form.seat_capacity}
                onChange={(e) => setForm({ ...form, seat_capacity: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Registration Number *
              </label>
              <input
                type="text"
                required
                value={form.registration_number}
                onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
                placeholder="e.g. TN-58-BB-9066"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 uppercase focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Status *</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as BusStatus })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional maintenance schedule, cabin amenities, or driver notes..."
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
              {saving ? 'Saving...' : editingBus ? 'Update Bus' : 'Save Bus'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* View Modal */}
      <AdminModal
        open={Boolean(viewingBus)}
        title={viewingBus?.bus_name || 'Bus Details'}
        subtitle={viewingBus ? `${viewingBus.bus_number} · ${viewingBus.registration_number}` : ''}
        onClose={() => setViewingBus(null)}
      >
        {viewingBus && (
          <dl className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <dt className="text-zinc-400">Bus Type</dt>
              <dd className="text-zinc-100 font-medium mt-0.5">{viewingBus.bus_type}</dd>
            </div>
            <div>
              <dt className="text-zinc-400">Seat Capacity</dt>
              <dd className="text-zinc-100 font-medium mt-0.5 tabular-nums">
                {viewingBus.seat_capacity} seats
              </dd>
            </div>
            <div>
              <dt className="text-zinc-400">Registration Number</dt>
              <dd className="text-zinc-100 font-mono mt-0.5">{viewingBus.registration_number}</dd>
            </div>
            <div>
              <dt className="text-zinc-400">Status</dt>
              <dd className="mt-0.5">
                <StatusBadge status={viewingBus.status} />
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-zinc-400">Notes</dt>
              <dd className="text-zinc-200 mt-1 whitespace-pre-wrap">
                {viewingBus.notes || 'No notes recorded.'}
              </dd>
            </div>
          </dl>
        )}
      </AdminModal>
    </div>
  );
};

export default AdminBusesView;
