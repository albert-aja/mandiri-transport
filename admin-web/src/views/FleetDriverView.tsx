import React, { useEffect, useState } from 'react';
import { opsApi } from '../api/client';
import { Driver, Vehicle } from '../types/ops';
import { Users, Car, CheckCircle2, AlertTriangle, Shield, Clock, Fuel, Search, RefreshCw } from 'lucide-react';

export const FleetDriverView: React.FC = () => {
  const [tab, setTab] = useState<'DRIVERS' | 'VEHICLES'>('DRIVERS');
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [driversData, vehiclesData] = await Promise.all([
        opsApi.listDrivers(),
        opsApi.listVehicles(),
      ]);
      setDrivers(driversData);
      setVehicles(vehiclesData);
    } catch (e: any) {
      console.error('Failed to load fleet and driver data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredDrivers = drivers.filter(
    (d) =>
      d.fullName.toLowerCase().includes(search.toLowerCase()) ||
      d.driverCode.toLowerCase().includes(search.toLowerCase()) ||
      d.phone.includes(search)
  );

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.registrationNumber.toLowerCase().includes(search.toLowerCase()) ||
      v.nameModel.toLowerCase().includes(search.toLowerCase()) ||
      v.vehicleType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Armada & Manajemen Driver</h1>
          <p className="text-sm text-gray-500 mt-1">
            Status ketersediaan pengemudi, armada kendaraan aktif, odometer, dan kesiapan operasional.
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

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => {
            setTab('DRIVERS');
            setSearch('');
          }}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
            tab === 'DRIVERS'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Daftar Driver ({drivers.length})
        </button>
        <button
          onClick={() => {
            setTab('VEHICLES');
            setSearch('');
          }}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
            tab === 'VEHICLES'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Car className="w-4 h-4" />
          Daftar Armada ({vehicles.length})
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={tab === 'DRIVERS' ? 'Cari nama driver, kode, nomor HP...' : 'Cari nomor plat, tipe mobil...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table content */}
      {tab === 'DRIVERS' ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3">Nama & Kode Driver</th>
                  <th className="px-6 py-3">Nomor Kontak</th>
                  <th className="px-6 py-3">Status Ketersediaan</th>
                  <th className="px-6 py-3">Batas Jam Harian</th>
                  <th className="px-6 py-3">Masa Berlaku SIM</th>
                  <th className="px-6 py-3 text-right">Kesiapan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      Memuat daftar driver...
                    </td>
                  </tr>
                ) : filteredDrivers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      Tidak ada data driver ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredDrivers.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">{d.fullName}</div>
                        <div className="text-xs text-gray-500">Kode: {d.driverCode}</div>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-800">{d.phone}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            d.availabilityStatus === 'AVAILABLE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : d.availabilityStatus === 'ON_LEAVE'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {d.availabilityStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-800">
                        {d.maxDailyHours || 12} Jam / hari
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">
                        {d.licenseExpiryDate ? d.licenseExpiryDate : 'Terverifikasi Aktif'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {d.availabilityStatus === 'AVAILABLE' ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Siap Jalan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-600 font-semibold">
                            <Clock className="w-3.5 h-3.5" /> Standby
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3">Nomor Plat & Tipe</th>
                  <th className="px-6 py-3">Model Armada</th>
                  <th className="px-6 py-3">Kapasitas Kursi</th>
                  <th className="px-6 py-3">Odometer (KM)</th>
                  <th className="px-6 py-3">Jenis BBM</th>
                  <th className="px-6 py-3 text-right">Status Kendaraan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      Memuat daftar armada...
                    </td>
                  </tr>
                ) : filteredVehicles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      Tidak ada armada ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredVehicles.map((v) => (
                    <tr key={v.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{v.registrationNumber}</div>
                        <div className="text-xs text-gray-500">{v.vehicleType}</div>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-800">{v.nameModel}</td>
                      <td className="px-6 py-4 text-gray-800">{v.passengerCapacity} Penumpang</td>
                      <td className="px-6 py-4 font-mono text-gray-800">
                        {v.currentOdometerKm?.toLocaleString('id-ID') || 0} km
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 text-xs text-gray-600">
                          <Fuel className="w-3.5 h-3.5 text-gray-400" />
                          {v.fuelType || 'Bensin (Pertalite/Pertamax)'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            v.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {v.status === 'ACTIVE' ? 'Siap Operasi' : 'Servis / Bengkel'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

