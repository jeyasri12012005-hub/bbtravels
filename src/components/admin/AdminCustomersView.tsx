import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Users, Search, Eye, RefreshCw } from 'lucide-react';
import { listCustomersWithSummary } from '../../services/adminService';
import type { BookingRecord, CustomerRecord } from '../../types/admin';
import { AdminModal, AlertBanner, EmptyState, LoadingPanel, StatusBadge } from './AdminShared';

export const AdminCustomersView: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [bookingsByCustomer, setBookingsByCustomer] = useState<Record<string, BookingRecord[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listCustomersWithSummary();
      setCustomers(res.customers);
      setBookingsByCustomer(res.bookingsByCustomerId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, searchQuery]);

  const selectedHistory = selectedCustomer
    ? bookingsByCustomer[selectedCustomer.id] || []
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">Customers Directory</h2>
          <p className="text-xs text-zinc-400">
            View BB Travels passengers and inspect booking history safely.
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

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search customers by name, phone number, email, or city..."
          className="w-full rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#D4AF37] py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <LoadingPanel label="Loading customer directory..." />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={customers.length === 0 ? 'No customers recorded yet' : 'No matching customers'}
          description={
            customers.length === 0
              ? 'Customer profiles are automatically created when bookings are submitted.'
              : 'Try searching with a different passenger name or phone number.'
          }
        />
      ) : (
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/70 text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4 font-medium">Customer Name</th>
                  <th className="py-3 px-4 font-medium">Contact</th>
                  <th className="py-3 px-4 font-medium">Bookings</th>
                  <th className="py-3 px-4 font-medium">Total Fare</th>
                  <th className="py-3 px-4 font-medium">Last Travel Date</th>
                  <th className="py-3 px-4 font-medium text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-zinc-800/40">
                    <td className="py-3 px-4 font-semibold text-zinc-100">{cust.full_name}</td>
                    <td className="py-3 px-4">
                      <div className="text-zinc-200 tabular-nums">{cust.phone}</div>
                      {cust.email && (
                        <div className="text-[11px] text-zinc-400">{cust.email}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-zinc-200 tabular-nums">
                      {cust.booking_count ?? 0}
                    </td>
                    <td className="py-3 px-4 font-medium text-zinc-100 tabular-nums">
                      ₹{Number(cust.total_spent || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-zinc-400 tabular-nums">
                      {cust.last_travel_date || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(cust)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-zinc-300 bg-zinc-800 hover:bg-zinc-700 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminModal
        open={Boolean(selectedCustomer)}
        title={selectedCustomer?.full_name || 'Customer Details'}
        subtitle={selectedCustomer ? `Phone: ${selectedCustomer.phone}` : ''}
        onClose={() => setSelectedCustomer(null)}
        maxWidthClass="max-w-2xl"
      >
        {selectedCustomer && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-zinc-950 border border-zinc-800 p-3.5 text-xs">
              <div>
                <div className="text-zinc-400">Email</div>
                <div className="text-zinc-100 mt-0.5">{selectedCustomer.email || '—'}</div>
              </div>
              <div>
                <div className="text-zinc-400">City</div>
                <div className="text-zinc-100 mt-0.5">{selectedCustomer.city || '—'}</div>
              </div>
              <div>
                <div className="text-zinc-400">Total Bookings</div>
                <div className="text-zinc-100 font-semibold mt-0.5 tabular-nums">
                  {selectedCustomer.booking_count ?? 0}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Booking History
              </h3>
              {selectedHistory.length === 0 ? (
                <p className="text-xs text-zinc-400 py-4">No bookings found for this customer.</p>
              ) : (
                <div className="rounded-lg border border-zinc-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-950 text-zinc-400 border-b border-zinc-800">
                      <tr>
                        <th className="py-2 px-3 font-medium">Code</th>
                        <th className="py-2 px-3 font-medium">Route</th>
                        <th className="py-2 px-3 font-medium">Travel Date</th>
                        <th className="py-2 px-3 font-medium">Seats</th>
                        <th className="py-2 px-3 font-medium">Amount</th>
                        <th className="py-2 px-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {selectedHistory.map((bk) => (
                        <tr key={bk.id}>
                          <td className="py-2 px-3 font-mono text-zinc-200">{bk.booking_code}</td>
                          <td className="py-2 px-3 text-zinc-300">{bk.route_label}</td>
                          <td className="py-2 px-3 text-zinc-300 tabular-nums">{bk.travel_date}</td>
                          <td className="py-2 px-3 font-mono text-zinc-300">
                            {bk.seat_numbers.join(', ') || '—'}
                          </td>
                          <td className="py-2 px-3 text-zinc-100 tabular-nums">
                            ₹{Number(bk.amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2 px-3">
                            <StatusBadge status={bk.booking_status} />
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
      </AdminModal>
    </div>
  );
};

export default AdminCustomersView;
