import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle,
  Clock,
  Filter,
  Plus,
  RefreshCw,
  Search,
  User,
} from 'lucide-react';
import { opsApi } from '../api/client';
import { Booking, Customer } from '../types/ops';

export const BookingManagementView: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [isQuickBookingOpen, setIsQuickBookingOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form fields for 30s Quick Booking
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [tripType, setTripType] = useState('AIRPORT_DROPOFF');
  const [pickupAddr, setPickupAddr] = useState('Medan');
  const [destAddr, setDestAddr] = useState('Bandara Kualanamu (KNO)');
  const [pickupTime, setPickupTime] = useState(new Date().toISOString().slice(0, 16));
  const [agreedFare, setAgreedFare] = useState<number>(250000);
  const [flightNumber, setFlightNumber] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const [bData, cData] = await Promise.all([
        opsApi.listBookings(),
        opsApi.listCustomers(),
      ]);
      setBookings(bData);
      setCustomers(cData);
    } catch (e) {
      console.error('Failed to load bookings:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        tripType,
        pickupAddress: pickupAddr,
        destinationAddress: destAddr,
        requestedPickupAt: new Date(pickupTime).toISOString(),
        agreedFare,
        flightNumber: flightNumber || undefined,
        bookingSource: 'MANUAL',
      };
      if (selectedCustomerId) {
        payload.customerId = selectedCustomerId;
      } else {
        payload.newCustomerName = newCustName || 'Tamu Telepon/Walk-in';
        payload.newCustomerPhone = newCustPhone || '+6281200000000';
      }

      await opsApi.createQuickBooking(payload);
      setIsQuickBookingOpen(false);
      setStatusMessage('Pesanan manual berhasil dibuat dalam 30 detik!');
      loadBookings();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal membuat pesanan cepat.');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.bookingCode.toLowerCase().includes(q) ||
      b.contactName.toLowerCase().includes(q) ||
      b.pickupAddress.toLowerCase().includes(q) ||
      b.destinationAddress.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-sky-400" />
            <span>Manajemen Pesanan Operasional (Manual & Aplikasi)</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Seluruh pesanan resmi terkonfirmasi yang masuk ke jalur penjadwalan supir dan armada.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadBookings}
            disabled={loading}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-lg flex items-center gap-2 border border-slate-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsQuickBookingOpen(true)}
            className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-lg text-sm flex items-center gap-2 shadow-lg shadow-sky-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>+ Pesanan Cepat Owner (30s)</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs opacity-70">
            Tutup
          </button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-slate-800/80 border border-slate-700/80 p-4 rounded-xl flex justify-between items-center gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari kode booking, nama, rute..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
          />
        </div>
        <div className="text-xs text-slate-400">Total: {filteredBookings.length} Pesanan</div>
      </div>

      {/* Bookings Table */}
      <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-4 py-3">Kode Booking</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Sumber</th>
                <th className="px-4 py-3">Rute & Tipe</th>
                <th className="px-4 py-3">Jadwal Jemput</th>
                <th className="px-4 py-3">Tarif Sepakat</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60 font-medium">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Belum ada pesanan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-sky-400 font-bold whitespace-nowrap">
                      {b.bookingCode}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{b.contactName}</div>
                      <div className="text-[10px] text-slate-400">{b.contactPhone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        b.bookingSource === 'CUSTOMER_APP'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-slate-700 text-slate-300'
                      }`}>
                        {b.bookingSource || 'MANUAL'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-white truncate max-w-xs">{b.pickupAddress} → {b.destinationAddress}</div>
                      <div className="text-[10px] text-slate-400">{b.tripType}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {new Date(b.requestedPickupAt).toLocaleString('id-ID', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })} WIB
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-400 whitespace-nowrap">
                      Rp {b.agreedFare?.toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Booking Modal */}
      {isQuickBookingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form
            onSubmit={handleQuickBookingSubmit}
            className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <span>Quick Booking Owner (30-60 Detik)</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsQuickBookingOpen(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Pilih Pelanggan Tetap</label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="">-- Tamu Baru / Telepon --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              {!selectedCustomerId && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Tamu Baru</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama pelanggan..."
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tipe Trip</label>
                <select
                  value={tripType}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="AIRPORT_DROPOFF">Drop-off Bandara KNO</option>
                  <option value="AIRPORT_PICKUP">Penjemputan Bandara KNO</option>
                  <option value="LOCAL">Dalam Kota Medan</option>
                  <option value="INTERCITY">Luar Kota (Berastagi/Kuala Tanjung)</option>
                  <option value="FULL_DAY_CHARTER">Charter Harian (Full-Day)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tarif Sepakat (Rp)</label>
                <input
                  type="number"
                  required
                  value={agreedFare}
                  onChange={(e) => setAgreedFare(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Alamat Penjemputan</label>
                <input
                  type="text"
                  required
                  value={pickupAddr}
                  onChange={(e) => setPickupAddr(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Alamat Tujuan</label>
                <input
                  type="text"
                  required
                  value={destAddr}
                  onChange={(e) => setDestAddr(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Waktu Jemput</label>
                <input
                  type="datetime-local"
                  required
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Kode Penerbangan (Opsional)</label>
                <input
                  type="text"
                  placeholder="Misal: GA-190, JT-210"
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-700">
              <button
                type="button"
                onClick={() => setIsQuickBookingOpen(false)}
                className="px-4 py-2 bg-slate-700 text-slate-300 rounded-lg text-xs"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-lg text-xs shadow-lg shadow-sky-500/20"
              >
                Terbitkan Pesanan Sekarang
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

