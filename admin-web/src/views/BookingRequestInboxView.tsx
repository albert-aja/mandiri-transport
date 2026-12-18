import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  ExternalLink,
  Filter,
  Inbox,
  MapPin,
  MessageSquare,
  Plane,
  RefreshCw,
  Search,
  User,
  XCircle,
} from 'lucide-react';
import { opsApi } from '../api/client';
import { BookingRequest, Driver, Vehicle } from '../types/ops';

export const BookingRequestInboxView: React.FC = () => {
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [statusFilter, setStatusFilter] = useState<'PENDING' | 'CONFIRMED' | 'REJECTED' | 'ALL'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  // Modal Review States
  const [selectedRequest, setSelectedRequest] = useState<BookingRequest | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  // Confirmation Form Fields
  const [agreedFareInput, setAgreedFareInput] = useState<number>(0);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');

  // Rejection Form Fields
  const [rejectionReason, setRejectionReason] = useState<string>('Armada pada jam tersebut sudah penuh terisi.');

  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const filter = statusFilter === 'ALL' ? undefined : statusFilter;
      const [reqs, drvs, vehs] = await Promise.all([
        opsApi.listBookingRequests(filter),
        opsApi.listDrivers(),
        opsApi.listVehicles(),
      ]);
      setRequests(reqs);
      setDrivers(drvs);
      setVehicles(vehs);
    } catch (e) {
      console.error('Failed to load requests:', e);
    } finally {
      setLoading(false);
    }
  };

  const openConfirmModal = (req: BookingRequest) => {
    setSelectedRequest(req);
    setAgreedFareInput(req.estimatedFare || 150000);
    setSelectedDriverId('');
    setSelectedVehicleId('');
    setSpecialInstructions(req.additionalNotes || '');
    setIsConfirmModalOpen(true);
  };

  const handleConfirmSubmit = async () => {
    if (!selectedRequest) return;
    try {
      await opsApi.confirmBookingRequest(selectedRequest.id, {
        agreedFare: agreedFareInput,
        driverId: selectedDriverId || undefined,
        vehicleId: selectedVehicleId || undefined,
        specialInstructions: specialInstructions || undefined,
      });
      setIsConfirmModalOpen(false);
      setActionMessage({
        type: 'success',
        text: `Pesanan ${selectedRequest.requestCode} berhasil dikonfirmasi ke operational booking!`,
      });
      loadData();
    } catch (e: any) {
      setActionMessage({
        type: 'error',
        text: e.response?.data?.message || 'Gagal mengonfirmasi pesanan.',
      });
    }
  };

  const openRejectModal = (req: BookingRequest) => {
    setSelectedRequest(req);
    setRejectionReason('Armada pada jam tersebut sudah penuh terisi.');
    setIsRejectModalOpen(true);
  };

  const handleRejectSubmit = async () => {
    if (!selectedRequest) return;
    try {
      await opsApi.rejectBookingRequest(selectedRequest.id, rejectionReason);
      setIsRejectModalOpen(false);
      setActionMessage({
        type: 'success',
        text: `Permintaan ${selectedRequest.requestCode} telah ditolak dengan alasan: "${rejectionReason}".`,
      });
      loadData();
    } catch (e: any) {
      setActionMessage({
        type: 'error',
        text: e.response?.data?.message || 'Gagal menolak pesanan.',
      });
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.requestCode.toLowerCase().includes(q) ||
      r.contactName.toLowerCase().includes(q) ||
      r.contactPhone.toLowerCase().includes(q) ||
      r.pickupAddress.toLowerCase().includes(q) ||
      r.destinationAddress.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Inbox className="w-6 h-6 text-amber-400" />
            <span>Kotak Masuk Permintaan Booking Pelanggan</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review permintaan sewa/antar jemput dari Aplikasi Pelanggan, tentukan tarif kesepakatan, dan jadwalkan armada.
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg flex items-center gap-2 border border-slate-700 transition-colors self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Action Notification Alert */}
      {actionMessage && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between border ${
            actionMessage.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
              : 'bg-red-950/40 border-red-500/50 text-red-300'
          }`}
        >
          <div className="flex items-center gap-2 text-sm">
            {actionMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button onClick={() => setActionMessage(null)} className="text-xs opacity-70 hover:opacity-100">
            Tutup
          </button>
        </div>
      )}

      {/* Controls & Search Filter Bar */}
      <div className="bg-slate-800/80 border border-slate-700/80 p-4 rounded-xl flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* Status Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          {(['PENDING', 'CONFIRMED', 'REJECTED', 'ALL'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === st
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-700'
              }`}
            >
              {st === 'PENDING'
                ? 'Menunggu Review'
                : st === 'CONFIRMED'
                ? 'Dikonfirmasi'
                : st === 'REJECTED'
                ? 'Ditolak'
                : 'Semua Status'}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari nama, kode, alamat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Requests Table / Cards */}
      {filteredRequests.length === 0 ? (
        <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-12 text-center text-slate-400">
          <Inbox className="w-12 h-12 mx-auto text-slate-600 mb-3" />
          <div className="text-base font-semibold text-slate-300">Tidak ada permintaan booking yang ditemukan.</div>
          <div className="text-xs text-slate-500 mt-1">
            Permintaan yang dikirim oleh pelanggan dari aplikasi mobile akan muncul di sini secara otomatis.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRequests.map((req) => (
            <div
              key={req.id}
              className={`bg-slate-800/80 border p-5 rounded-xl transition-all ${
                req.status === 'PENDING'
                  ? 'border-amber-500/40 hover:border-amber-500 shadow-lg shadow-amber-500/5'
                  : 'border-slate-700/80 hover:border-slate-600'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-amber-400 font-bold">
                    {req.requestCode}
                  </span>
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <span>{req.contactName}</span>
                    </h3>
                    <div className="text-xs text-slate-400 flex items-center gap-3 mt-0.5">
                      <span>Telp: {req.contactPhone}</span>
                      <a
                        href={`https://wa.me/${req.contactPhone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>Chat WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs text-slate-400 font-medium">Estimasi Sistem</div>
                    <div className="text-base font-extrabold text-amber-400">
                      Rp {req.estimatedFare?.toLocaleString('id-ID') || '-'}
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                      req.status === 'PENDING'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : req.status === 'CONFIRMED'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
              </div>

              {/* Request Journey & Flight Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 py-4 text-xs">
                <div>
                  <div className="text-slate-400 font-semibold mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-400" />
                    <span>Rute Perjalanan ({req.tripType})</span>
                  </div>
                  <div className="text-slate-200">
                    <span className="font-semibold text-white">Jemput:</span> {req.pickupAddress}
                  </div>
                  <div className="text-slate-200 mt-1">
                    <span className="font-semibold text-white">Tujuan:</span> {req.destinationAddress}
                  </div>
                </div>

                <div>
                  <div className="text-slate-400 font-semibold mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-sky-400" />
                    <span>Waktu Penjemputan</span>
                  </div>
                  <div className="text-slate-200 font-medium">
                    {new Date(req.requestedPickupAt).toLocaleString('id-ID', {
                      dateStyle: 'full',
                      timeStyle: 'short',
                    })}{' '}
                    WIB
                  </div>
                  <div className="text-slate-400 mt-1">
                    Kapasitas: {req.passengerCount} Penumpang • {req.luggageCount} Koper ({req.vehiclePreference || 'MPV'})
                  </div>
                </div>

                <div>
                  <div className="text-slate-400 font-semibold mb-1 flex items-center gap-1">
                    <Plane className="w-3.5 h-3.5 text-sky-400" />
                    <span>Info Penerbangan & Catatan</span>
                  </div>
                  {req.flightNumber ? (
                    <div className="text-sky-400 font-mono font-bold">
                      ✈ Penerbangan {req.flightNumber}
                    </div>
                  ) : (
                    <div className="text-slate-500">Tanpa kode penerbangan</div>
                  )}
                  {req.additionalNotes && (
                    <div className="text-slate-300 italic mt-1 bg-slate-900/60 p-2 rounded border border-slate-700/50">
                      "{req.additionalNotes}"
                    </div>
                  )}
                </div>
              </div>

              {/* Review Actions */}
              {req.status === 'PENDING' && (
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                  <button
                    onClick={() => openRejectModal(req)}
                    className="px-4 py-2 bg-slate-800 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Tolak Permintaan</span>
                  </button>
                  <button
                    onClick={() => openConfirmModal(req)}
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Review & Konfirmasi Pesanan</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {isConfirmModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <h3 className="font-bold text-lg text-white">
                Konfirmasi Permintaan: {selectedRequest.requestCode}
              </h3>
              <button
                onClick={() => setIsConfirmModalOpen(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 text-xs text-slate-300 space-y-1">
              <div>
                <span className="font-semibold text-white">Pelanggan:</span> {selectedRequest.contactName} ({selectedRequest.contactPhone})
              </div>
              <div>
                <span className="font-semibold text-white">Rute:</span> {selectedRequest.pickupAddress} → {selectedRequest.destinationAddress}
              </div>
              <div>
                <span className="font-semibold text-white">Waktu:</span> {new Date(selectedRequest.requestedPickupAt).toLocaleString('id-ID')} WIB
              </div>
            </div>

            {/* Agreed Fare Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Tarif Kesepakatan Final (Rp) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                value={agreedFareInput}
                onChange={(e) => setAgreedFareInput(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono font-bold focus:border-amber-400 focus:outline-none"
              />
              <span className="text-xs text-slate-400 mt-0.5 block">
                Estimasi sistem awal: Rp {selectedRequest.estimatedFare?.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Driver Assignment (Optional inline) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Pilih Supir (Opsional)
                </label>
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                >
                  <option value="">Tugaskan Nanti di Jadwal</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName} ({d.availabilityStatus})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Pilih Unit Kendaraan
                </label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                >
                  <option value="">Tugaskan Nanti di Jadwal</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registrationNumber} — {v.nameModel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Catatan Khusus untuk Supir
              </label>
              <textarea
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Misal: Siapkan papan nama kedatangan KNO, bantu 2 koper..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-700">
              <button
                onClick={() => setIsConfirmModalOpen(false)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-xs font-medium text-slate-300 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmSubmit}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg shadow-amber-500/20"
              >
                Konfirmasi & Terbitkan Jadwal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {isRejectModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-white">Tolak Permintaan Booking</h3>
            <p className="text-xs text-slate-400">
              Pelanggan akan menerima notifikasi penjelasan bahwa permohonan ({selectedRequest.requestCode}) tidak dapat dilayani.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Alasan Penolakan
              </label>
              <select
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-red-400 focus:outline-none mb-2"
              >
                <option value="Armada pada jam tersebut sudah penuh terisi.">Armada penuh (Full-booked)</option>
                <option value="Jadwal penjemputan terlalu mendesak untuk persiapan armada.">Jadwal terlalu mendesak</option>
                <option value="Alamat penjemputan berada di luar jangkauan operasional saat ini.">Di luar jangkauan layanan</option>
                <option value="Unit kendaraan sesuai preferensi pelanggan sedang dalam perawatan rutin.">Unit preferensi sedang diservis</option>
              </select>
              <textarea
                rows={2}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-red-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-700">
              <button
                onClick={() => setIsRejectModalOpen(false)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-xs font-medium text-slate-300 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={handleRejectSubmit}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg shadow-lg shadow-red-600/20"
              >
                Tolak & Beritahu Pelanggan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

