import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { MessageSquareText, Search, Trash2, RefreshCw, Eye } from 'lucide-react';
import { deleteEnquiry, listEnquiries, updateEnquiry } from '../../services/adminService';
import type { EnquiryRecord, EnquiryStatus } from '../../types/admin';
import { AdminModal, AlertBanner, EmptyState, LoadingPanel, StatusBadge } from './AdminShared';

export const AdminEnquiriesView: React.FC = () => {
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | EnquiryStatus>('ALL');

  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('New');
  const [editNotes, setEditNotes] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listEnquiries();
      setEnquiries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enquiries, searchQuery, statusFilter]);

  const openModal = (item: EnquiryRecord) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.admin_notes || '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateEnquiry(selected.id, {
        status: editStatus,
        admin_notes: editNotes.trim(),
      });
      setSelected(updated);
      setSuccess(`Updated enquiry from ${updated.name} to ${updated.status}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update enquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (item: EnquiryRecord, status: EnquiryStatus) => {
    setError(null);
    setSuccess(null);
    try {
      await updateEnquiry(item.id, { status });
      setSuccess(`Marked enquiry from ${item.name} as ${status}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update enquiry status.');
    }
  };

  const handleDelete = async (item: EnquiryRecord) => {
    setError(null);
    setSuccess(null);
    try {
      await deleteEnquiry(item.id);
      setSuccess(`Deleted enquiry from ${item.name}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Customer Enquiries & Contact Requests</h2>
          <p className="text-xs text-zinc-400">
            Track incoming website enquiries and update follow-up status.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="self-start sm:self-auto px-3 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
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
            placeholder="Search enquiries by name, phone, email, or message..."
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | EnquiryStatus)}
          className="rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-200 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Resolved">Resolved</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <LoadingPanel label="Loading customer enquiries..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title={enquiries.length === 0 ? 'No enquiries received yet' : 'No matching enquiries'}
          description={
            enquiries.length === 0
              ? 'Messages submitted through the BB Travels website enquiry form will appear here.'
              : 'Adjust your search term or status filter.'
          }
        />
      ) : (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/70 text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Message</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-800/40 align-top">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-zinc-100">{item.name}</div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">{item.phone}</div>
                      {item.email && (
                        <div className="text-[11px] text-zinc-500">{item.email}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-zinc-300 max-w-md">
                      {item.subject && (
                        <div className="font-medium text-zinc-200 mb-0.5">{item.subject}</div>
                      )}
                      <p className="line-clamp-2 text-zinc-400">{item.message}</p>
                    </td>
                    <td className="py-3 px-4 text-zinc-400 whitespace-nowrap tabular-nums">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        {item.status === 'New' && (
                          <button
                            type="button"
                            onClick={() => handleQuickStatus(item, 'Contacted')}
                            className="px-2 py-1 rounded text-[11px] font-medium bg-sky-950/80 hover:bg-sky-900 text-sky-300 border border-sky-800 cursor-pointer"
                          >
                            Mark Contacted
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openModal(item)}
                          title="View & Respond"
                          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          title="Delete Enquiry"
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
        open={Boolean(selected)}
        title={selected ? `Enquiry from ${selected.name}` : 'Enquiry Details'}
        subtitle={selected ? `${selected.phone}${selected.email ? ` · ${selected.email}` : ''}` : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-3.5 text-xs space-y-1.5">
              <div className="text-zinc-400">
                Received: {new Date(selected.created_at).toLocaleString()}
              </div>
              {selected.subject && (
                <div className="font-semibold text-zinc-100">{selected.subject}</div>
              )}
              <p className="text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {selected.message}
              </p>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Follow-up Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Record call outcome, quoted fare, or WhatsApp reply details..."
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Update Enquiry'}
                </button>
              </div>
            </form>
          </div>
        )}
      </AdminModal>
    </div>
  );
};

export default AdminEnquiriesView;
