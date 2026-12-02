import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Package as PackageIcon, Plus, Search, Pencil, Trash2, Power, Upload } from 'lucide-react';
import {
  createPackage,
  deletePackage,
  listPackages,
  setPackageStatus,
  updatePackage,
} from '../../services/adminService';
import { uploadToBBTravelsStorage } from '../../lib/supabase';
import type { PackageRecord, PackageStatus } from '../../types/admin';
import { AdminModal, AlertBanner, EmptyState, LoadingPanel, StatusBadge } from './AdminShared';

interface PackageFormState {
  package_name: string;
  destination: string;
  description: string;
  duration: string;
  price: string;
  inclusions_text: string;
  exclusions_text: string;
  image_url: string;
  status: PackageStatus;
}

const INITIAL_PACKAGE_FORM: PackageFormState = {
  package_name: '',
  destination: '',
  description: '',
  duration: '2 Days / 1 Night',
  price: '3500',
  inclusions_text: 'Luxury AC Coach Travel, Toll & Parking Charges',
  exclusions_text: 'Personal Expenses, Entry Tickets',
  image_url: '',
  status: 'Active',
};

function splitLines(input: string): string[] {
  return input
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const AdminPackagesView: React.FC = () => {
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PackageStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<PackageRecord | null>(null);
  const [form, setForm] = useState<PackageFormState>(INITIAL_PACKAGE_FORM);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listPackages();
      setPackages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load travel packages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return packages.filter((pkg) => {
      const matchesStatus = statusFilter === 'ALL' || pkg.status === statusFilter;
      const matchesQuery =
        !q ||
        pkg.package_name.toLowerCase().includes(q) ||
        pkg.destination.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [packages, searchQuery, statusFilter]);

  const openAddModal = () => {
    setEditingPkg(null);
    setForm(INITIAL_PACKAGE_FORM);
    setModalOpen(true);
  };

  const openEditModal = (pkg: PackageRecord) => {
    setEditingPkg(pkg);
    setForm({
      package_name: pkg.package_name,
      destination: pkg.destination,
      description: pkg.description || '',
      duration: pkg.duration,
      price: String(pkg.price),
      inclusions_text: pkg.inclusions.join(', '),
      exclusions_text: pkg.exclusions.join(', '),
      image_url: pkg.image_url || '',
      status: pkg.status,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const publicUrl = await uploadToBBTravelsStorage(file, 'packages');
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to upload package image to Supabase Storage (bucket: bbtravels).'
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.package_name.trim() || !form.destination.trim() || !form.duration.trim()) {
      setError('Package Name, Destination, and Duration are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        package_name: form.package_name.trim(),
        destination: form.destination.trim(),
        description: form.description.trim(),
        duration: form.duration.trim(),
        price: Number(form.price) || 0,
        inclusions: splitLines(form.inclusions_text),
        exclusions: splitLines(form.exclusions_text),
        image_url: form.image_url.trim(),
        status: form.status,
      };

      if (editingPkg) {
        await updatePackage(editingPkg.id, payload);
        setSuccess(`Updated package "${payload.package_name}".`);
      } else {
        await createPackage(payload);
        setSuccess(`Created package "${payload.package_name}".`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save package.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (pkg: PackageRecord) => {
    const nextStatus: PackageStatus = pkg.status === 'Active' ? 'Inactive' : 'Active';
    setError(null);
    setSuccess(null);
    try {
      await setPackageStatus(pkg.id, nextStatus);
      setSuccess(`Package "${pkg.package_name}" marked as ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update package status.');
    }
  };

  const handleDelete = async (pkg: PackageRecord) => {
    setError(null);
    setSuccess(null);
    try {
      await deletePackage(pkg.id);
      setSuccess(`Deleted package "${pkg.package_name}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete package.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Travel Packages & Special Offers</h2>
          <p className="text-xs text-zinc-400">
            Create and manage BB Travels tour packages, inclusions, pricing, and Storage images.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="self-start sm:self-auto px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Package</span>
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
            placeholder="Search packages by name or destination..."
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | PackageStatus)}
          className="rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-200 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <LoadingPanel label="Loading travel packages..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={PackageIcon}
          title={packages.length === 0 ? 'No packages added yet' : 'No matching packages'}
          description={
            packages.length === 0
              ? 'Add tour packages or seasonal fare promotions to display them on the BB Travels Special Offers section.'
              : 'Try a different search term or status filter.'
          }
          action={
            packages.length === 0 ? (
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] text-zinc-950 cursor-pointer"
              >
                Create First Package
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {pkg.image_url ? (
                  <img
                    src={pkg.image_url}
                    alt={pkg.package_name}
                    className="w-full h-40 object-cover border-b border-zinc-800"
                  />
                ) : (
                  <div className="w-full h-28 bg-zinc-950 border-b border-zinc-800 flex items-center justify-center text-zinc-600 text-xs">
                    No package image uploaded
                  </div>
                )}

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-zinc-100">{pkg.package_name}</h3>
                      <p className="text-xs text-[#E5C158] font-medium">{pkg.destination}</p>
                    </div>
                    <StatusBadge status={pkg.status} />
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-2">{pkg.description}</p>

                  <div className="flex items-center justify-between pt-2 text-xs border-t border-zinc-800/80">
                    <span className="text-zinc-400">{pkg.duration}</span>
                    <span className="font-bold text-zinc-100 tabular-nums">
                      ₹{Number(pkg.price).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-4 py-2.5 bg-zinc-950/60 border-t border-zinc-800 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(pkg)}
                  title="Edit Package"
                  className="p-1.5 rounded-md text-zinc-400 hover:text-[#E5C158] hover:bg-zinc-800 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(pkg)}
                  title={pkg.status === 'Active' ? 'Deactivate Package' : 'Activate Package'}
                  className="p-1.5 rounded-md text-zinc-400 hover:text-amber-300 hover:bg-zinc-800 cursor-pointer"
                >
                  <Power className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(pkg)}
                  title="Delete Package"
                  className="p-1.5 rounded-md text-zinc-400 hover:text-red-400 hover:bg-zinc-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editingPkg ? 'Edit Travel Package' : 'Add Travel Package'}
        subtitle="Packages marked Active appear dynamically in BB Travels Special Offers."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Package Name *
              </label>
              <input
                type="text"
                required
                value={form.package_name}
                onChange={(e) => setForm({ ...form, package_name: e.target.value })}
                placeholder="e.g. Madurai – Rameswaram Temple Tour"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Destination *
              </label>
              <input
                type="text"
                required
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                placeholder="e.g. Rameswaram & Dhanushkodi"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Duration *
              </label>
              <input
                type="text"
                required
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 2 Days / 1 Night"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Price (₹) *</label>
              <input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Overview of itinerary, coach comfort, and highlights..."
              className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Inclusions (comma-separated)
              </label>
              <textarea
                rows={2}
                value={form.inclusions_text}
                onChange={(e) => setForm({ ...form, inclusions_text: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Exclusions (comma-separated)
              </label>
              <textarea
                rows={2}
                value={form.exclusions_text}
                onChange={(e) => setForm({ ...form, exclusions_text: e.target.value })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Package Image (Supabase Storage)
              </label>
              <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 hover:border-[#D4AF37] bg-zinc-950 px-3 py-2 text-xs text-zinc-300 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PackageStatus })}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          {form.image_url && (
            <div className="rounded-lg border border-zinc-800 p-2 bg-zinc-950 flex items-center gap-3">
              <img
                src={form.image_url}
                alt="Package preview"
                className="w-16 h-12 rounded object-cover"
              />
              <span className="text-[11px] text-zinc-400 truncate flex-1">{form.image_url}</span>
            </div>
          )}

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
              disabled={saving || uploadingImage}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : editingPkg ? 'Update Package' : 'Save Package'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default AdminPackagesView;
