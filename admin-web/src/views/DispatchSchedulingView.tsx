import React, { useEffect, useState } from 'react';
import { opsApi } from '../api/client';
import { Trip, Driver, Vehicle } from '../types/ops';
import { Calendar, Clock, AlertTriangle, CheckCircle, Car, User, Search, RefreshCw } from 'lucide-react';

export const DispatchSchedulingView: React.FC = () => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  // Assign modal state
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [overrideReason, setOverrideReason] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tripsData, driversData, vehiclesData] = await Promise.all([
        opsApi.listTrips(),
        opsApi.listDrivers(),
        opsApi.listVehicles(),
      ]);
      setTrips(tripsData);
      setDrivers(driversData);
      setVehicles(vehiclesData);
    } catch (e: any) {
      console.error('Failed to load dispatch data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAssign = (trip: Trip) => {
    setSelectedTrip(trip);
    setSelectedDriverId(trip.driverId || (drivers.length > 0 ? drivers[0].id : ''));
    setSelectedVehicleId(trip.vehicleId || (vehicles.length > 0 ? vehicles[0].id : ''));
    setOverrideReason('');
    setActionError(null);
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrip || !selectedDriverId || !selectedVehicleId) return;

    setIsAssigning(true);
    setActionError(null);
    try {
      await opsApi.assignTrip(selectedTrip.id, {
        driverId: selectedDriverId,
        vehicleId: selectedVehicleId,
        overrideReason: overrideReason || undefined,
      });
      setSelectedTrip(null);
      await loadData();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Gagal menetapkan driver dan armada. Cek bentrok jadwal.');
    } finally {
      setIsAssigning(false);
    }
  };

  const filteredTrips = trips.filter((t) => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesSearch =
      t.tripCode.toLowerCase().includes(search.toLowerCase()) ||
      t.pickupAddress.toLowerCase().includes(search.toLowerCase()) ||
      t.destinationAddress.toLowerCase().includes(search.toLowerCase()) ||
      (t.driverName && t.driverName.toLowerCase().includes(search.toLowerCase())) ||
      (t.vehiclePlate && t.vehiclePlate.toLowerCase().includes(search.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Penjadwalan & Dispatch Operasional</h1>
          <p className="text-sm text-gray-500 mt-1">
            Alokasikan driver dan armada, atur buffer waktu perjalanan, dan kelola trip operasional.
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Segarkan Data
        </button>
      </div>

      {/* Driver & Vehicle Availability Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <User className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-gray-500 font-medium">Driver Tersedia</div>
            <div className="text-xl font-bold text-gray-900">
              {drivers.filter((d) => d.availabilityStatus === 'AVAILABLE').length} / {drivers.length}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-gray-500 font-medium">Armada Aktif</div>
            <div className="text-xl font-bold text-gray-900">
              {vehicles.filter((v) => v.status === 'ACTIVE').length} / {vehicles.length}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-gray-500 font-medium">Trip Dijadwalkan</div>
            <div className="text-xl font-bold text-gray-900">
              {trips.filter((t) => t.status === 'SCHEDULED' || t.status === 'CONFIRMED').length}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-gray-500 font-medium">Trip Selesai Hari Ini</div>
            <div className="text-xl font-bold text-gray-900">
              {trips.filter((t) => t.status === 'COMPLETED').length}
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status:</span>
          <div className="flex flex-wrap gap-1">
            {['ALL', 'SCHEDULED', 'EN_ROUTE', 'IN_TRIP', 'COMPLETED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {st === 'ALL' ? 'Semua Trip' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari kode, rute, driver, plat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Trips Timeline Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-600" />
            <h2 className="text-sm font-semibold text-gray-800">Daftar Trip Operasional</h2>
          </div>
          <span className="text-xs text-gray-500">Total: {filteredTrips.length} trip</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="px-6 py-3">Kode & Tipe</th>
                <th className="px-6 py-3">Jadwal Jemput</th>
                <th className="px-6 py-3">Rute & Lokasi</th>
                <th className="px-6 py-3">Driver & Armada</th>
                <th className="px-6 py-3">Status Trip</th>
                <th className="px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                    Memuat jadwal trip...
                  </td>
                </tr>
              ) : filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                    Tidak ada trip sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredTrips.map((t) => {
                  const hasAssignment = !!(t.driverId && t.vehicleId);
                  return (
                    <tr key={t.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">{t.tripCode}</div>
                        <div className="text-xs text-gray-500">{t.tripType} {t.flightNumber ? `• ${t.flightNumber}` : ''}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {new Date(t.scheduledPickupAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(t.scheduledPickupAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs">
                        <div className="truncate text-gray-900 font-medium" title={t.pickupAddress}>
                          Dari: {t.pickupAddress}
                        </div>
                        <div className="truncate text-xs text-gray-500 mt-0.5" title={t.destinationAddress}>
                          Ke: {t.destinationAddress}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {hasAssignment ? (
                          <div>
                            <div className="font-medium text-gray-900 flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-gray-400" />
                              {t.driverName || 'Driver Terdaftar'}
                            </div>
                            <div className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                              <Car className="w-3.5 h-3.5 text-gray-400" />
                              {t.vehiclePlate || 'Armada Mandiri'} {t.vehicleModel ? `(${t.vehicleModel})` : ''}
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            <AlertTriangle className="w-3 h-3" /> Belum Di-assign
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            t.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.status === 'IN_TRIP' || t.status === 'EN_ROUTE'
                              ? 'bg-blue-100 text-blue-800 animate-pulse'
                              : t.status === 'SCHEDULED' || t.status === 'CONFIRMED'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleOpenAssign(t)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-semibold transition"
                        >
                          {hasAssignment ? 'Ubah Alokasi' : 'Assign Driver'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assignment Modal */}
      {selectedTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-gray-900">Alokasikan Driver & Armada</h3>
            <p className="text-xs text-gray-500 mt-1">
              Trip: <span className="font-semibold text-gray-800">{selectedTrip.tripCode}</span> ({selectedTrip.pickupAddress} &rarr; {selectedTrip.destinationAddress})
            </p>

            {actionError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                {actionError}
              </div>
            )}

            <form onSubmit={handleAssignSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Pilih Driver</label>
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">-- Pilih Driver --</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName} ({d.driverCode}) - Status: {d.availabilityStatus}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Pilih Kendaraan / Armada</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">-- Pilih Armada --</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registrationNumber} - {v.nameModel} ({v.passengerCapacity} Kursi) - {v.status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Alasan Override (Jika Ada Konflik Jadwal)</label>
                <input
                  type="text"
                  placeholder="Contoh: Izin Owner darurat khusus bandara"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedTrip(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isAssigning}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition shadow-sm disabled:opacity-50"
                >
                  {isAssigning ? 'Menyimpan...' : 'Konfirmasi Alokasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

