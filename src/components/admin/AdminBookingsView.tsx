import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { TicketCheck, Search, Eye, RefreshCw } from 'lucide-react';
import { listBookings, updateBookingStatuses } from '../../services/adminService';
import type { BookingRecord, BookingStatus, PaymentStatus } from '../../types/admin';
import { AdminModal, AlertBanner, EmptyState, LoadingPanel, StatusBadge } from './AdminShared';

export const AdminBookingsView: React.FC = () => {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [editStatus, setEditStatus] = useState<BookingStatus>('Pending');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('Pending');
  const [editNotes, setEditNotes] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listBookings();
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((bk) => {
      const matchesStatus = statusFilter === 'ALL' || bk.booking_status === statusFilter;
      const matchesDate = !dateFilter || bk.travel_date === dateFilter;
      const matchesQuery =
        !q ||
        bk.booking_code.toLowerCase().includes(q) ||
        bk.customer_name.toLowerCase().includes(q) ||
        bk.phone.toLowerCase().includes(q) ||
        bk.route_label.toLowerCase().includes(q) ||
        bk.seat_numbers.join(',').toLowerCase().includes(q);
      return matchesStatus && matchesDate && matchesQuery;
    });
  }, [bookings, searchQuery, statusFilter, dateFilter]);

  const openDetailModal = (bk: BookingRecord) => {
    setSelectedBooking(bk);
    setEditStatus(bk.booking_status);
    setEditPaymentStatus(bk.payment_status);
    setEditNotes(bk.notes || '');
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setUpdating(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateBookingStatuses(selectedBooking.id, {
        booking_status: editStatus,
        payment_status: editPaymentStatus,
        notes: editNotes.trim(),
      });
      setSelectedBooking(updated);
      setSuccess(`Updated booking ${updated.booking_code} (${updated.booking_status}).`);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update booking.');
    } finally {
      setUpdating(false);
    }
  };

  const handleQuickStatus = async (bk: BookingRecord, status: BookingStatus) => {
    setError(null);
    setSuccess(null);
    try {
      await updateBookingStatuses(bk.id, { booking_status: status });
      setSuccess(`Booking ${bk.booking_code} marked as ${status}.`);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update booking status.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Bookings Management</h2>
          <p className="text-xs text-zinc-400">
            Review real ticket reservations, confirm payments, and manage trip statuses.
          </p>
        </div>
        <button
          type="button"
          onClick={loadBookings}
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

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="relative sm:col-span-6">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Booking ID, passenger name, phone, route, or seat..."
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
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | BookingStatus)}
            className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-200 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingPanel label="Loading bookings..." />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={TicketCheck}
          title={bookings.length === 0 ? 'No bookings recorded yet' : 'No matching bookings'}
          description={
            bookings.length === 0
              ? 'Submitted ticket reservations from BB Travels customers will appear here.'
              : 'Adjust your search query or filters to find specific reservations.'
          }
        />
      ) : (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/70 text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4 font-medium">Booking ID</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Route & Date</th>
                  <th className="py-3 px-4 font-medium">Seats</th>
                  <th className="py-3 px-4 font-medium">Amount</th>
                  <th className="py-3 px-4 font-medium">Payment</th>
                  <th className="py-3 px-4 font-medium">Booking Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredBookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-zinc-800/40">
                    <td className="py-3 px-4">
                      <div className="font-mono font-semibold text-zinc-100">{bk.booking_code}</div>
                      <div className="text-[11px] text-zinc-500 tabular-nums">
                        {new Date(bk.booking_date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-zinc-100">{bk.customer_name}</div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">{bk.phone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-zinc-200">{bk.route_label}</div>
                      <div className="text-[11px] text-zinc-400 tabular-nums">
                        Travel: {bk.travel_date}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-200">
                      {bk.seat_numbers.length > 0 ? bk.seat_numbers.join(', ') : '—'}
                    </td>
                    <td className="py-3 px-4 font-semibold text-zinc-100 tabular-nums">
                      ₹{Number(bk.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={bk.payment_status} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={bk.booking_status} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        {bk.booking_status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => handleQuickStatus(bk, 'Confirmed')}
                            className="px-2 py-1 rounded text-[11px] font-medium bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 cursor-pointer"
                          >
                            Confirm
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openDetailModal(bk)}
                          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
                          title="View & Manage Booking"
                        >
                          <Eye className="w-3.5 h-3.5" />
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
        open={Boolean(selectedBooking)}
        title={selectedBooking ? `Booking ${selectedBooking.booking_code}` : 'Booking Details'}
        subtitle={
          selectedBooking
            ? `${selectedBooking.customer_name} · ${selectedBooking.route_label}`
            : ''
        }
        onClose={() => setSelectedBooking(null)}
      >
        {selectedBooking && (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-3 text-xs rounded-lg bg-zinc-950 border border-zinc-800 p-4">
              <div>
                <dt className="text-zinc-400">Passenger</dt>
                <dd className="text-zinc-100 font-medium mt-0.5">
                  {selectedBooking.customer_name} ({selectedBooking.gender})
                </dd>
              </div>
              <div>
                <dt className="text-zinc-400">Phone / Email</dt>
                <dd className="text-zinc-100 mt-0.5 tabular-nums">
                  {selectedBooking.phone}
                  {selectedBooking.email ? ` · ${selectedBooking.email}` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-400">Travel Date</dt>
                <dd className="text-zinc-100 mt-0.5 tabular-nums">
                  {selectedBooking.travel_date}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-400">Seat Number(s)</dt>
                <dd className="text-zinc-100 font-mono mt-0.5">
                  {selectedBooking.seat_numbers.join(', ') || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-400">Boarding / Dropping</dt>
                <dd className="text-zinc-200 mt-0.5">
                  {selectedBooking.boarding_point || '—'} →{' '}
                  {selectedBooking.dropping_point || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-400">Total Amount</dt>
                <dd className="text-[#E5C158] font-bold mt-0.5 tabular-nums">
                  ₹{Number(selectedBooking.amount || 0).toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>

            <form onSubmit={handleSaveStatus} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Booking Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Payment Status
                  </label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Partial">Partial</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Admin Notes</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Optional verification reference, payment receipt ID, or cancellation note..."
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-700 focus:border-[#D4AF37] px-3 py-2 text-xs text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                {selectedBooking.booking_status !== 'Cancelled' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditStatus('Cancelled');
                    }}
                    className="px-3 py-2 rounded-lg text-xs font-medium text-red-300 bg-red-950/40 hover:bg-red-950/70 border border-red-900/60 cursor-pointer"
                  >
                    Mark as Cancelled
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    className="px-4 py-2 rounded-lg text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#E2BE4E] text-zinc-950 disabled:opacity-50 cursor-pointer"
                  >
                    {updating ? 'Saving...' : 'Update Booking'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </AdminModal>
    </div>
  );
};

export default AdminBookingsView;
