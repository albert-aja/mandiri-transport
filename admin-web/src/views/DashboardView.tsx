import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Car,
  Clock,
  DollarSign,
  Inbox,
  Plane,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { opsApi } from '../api/client';
import { BookingRequest, CashCustodySummary, Driver, Trip, Vehicle } from '../types/ops';

interface Props {
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<Props> = ({ onNavigate }) => {
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [custody, setCustody] = useState<CashCustodySummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [reqData, tripData, drvData, vehData, custodyData] = await Promise.all([
        opsApi.listBookingRequests('PENDING'),
        opsApi.listTrips(),
        opsApi.listDrivers(),
        opsApi.listVehicles(),
        opsApi.getCashCustodySummary(),
      ]);
      setRequests(reqData);
      setTrips(tripData);
      setDrivers(drvData);
      setVehicles(vehData);
      setCustody(custodyData);
    } catch (e) {
      console.error('Failed to load dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  const pendingCount = requests.length;
  const activeTrips = trips.filter((t) =>
    ['ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'PASSENGER_ONBOARD'].includes(t.status)
  );
  const availableDrivers = drivers.filter((d) => d.availabilityStatus === 'AVAILABLE').length;
  const activeVehicles = vehicles.filter((v) => v.status === 'ACTIVE').length;
  const totalCashHeld = custody?.totalHeldByDrivers || 0;

  return (
    <div className="space-y-6">
      {/* Top Welcome & Summary Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-800/60 p-6 rounded-xl border border-slate-700/60 backdrop-blur-sm">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span>Mandiri Transport — Pusat Operasional Medan</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30 font-medium">
              Live Monorepo
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manajemen armada, penjemputan KNO, charter harian & pertanggungjawaban kas operasional.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('inbox')}
            className="relative px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold rounded-lg flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all text-sm"
          >
            <Inbox className="w-4 h-4" />
            <span>Kotak Permintaan</span>
            {pendingCount > 0 && (
              <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full font-bold animate-pulse">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => onNavigate('bookings')}
            className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-slate-950 font-semibold rounded-lg flex items-center gap-2 shadow-lg shadow-sky-500/20 transition-all text-sm"
          >
            <Calendar className="w-4 h-4" />
            <span>+ Pesanan Manual (30s)</span>
          </button>
        </div>
      </div>

      {/* Urgent Alert Banner (Pending Requests) */}
      {pendingCount > 0 && (
        <div className="bg-amber-950/40 border border-amber-500/50 p-4 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-amber-300">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <div>
              <div className="font-semibold text-sm">
                Ada {pendingCount} Permintaan Booking Baru dari Aplikasi Pelanggan!
              </div>
              <div className="text-xs text-amber-400/80">
                Segera review dan konfirmasi tarif untuk menjadwalkan supir dan kendaraan.
              </div>
            </div>
          </div>
          <button
            onClick={() => onNavigate('inbox')}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
          >
            Buka Inbox Review
          </button>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Requests */}
        <div
          onClick={() => onNavigate('inbox')}
          className="bg-slate-800/80 border border-slate-700/80 p-5 rounded-xl hover:border-amber-500/50 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Permintaan Pelanggan
            </span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Inbox className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{pendingCount}</span>
            <span className="text-xs text-amber-400 font-medium">Menunggu Owner</span>
          </div>
        </div>

        {/* Active Trips */}
        <div
          onClick={() => onNavigate('dispatch')}
          className="bg-slate-800/80 border border-slate-700/80 p-5 rounded-xl hover:border-sky-500/50 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Trip Sedang Berjalan
            </span>
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{activeTrips.length}</span>
            <span className="text-xs text-sky-400 font-medium">Armada di Jalan</span>
          </div>
        </div>

        {/* Fleet & Driver Availability */}
        <div
          onClick={() => onNavigate('fleet')}
          className="bg-slate-800/80 border border-slate-700/80 p-5 rounded-xl hover:border-emerald-500/50 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Kesiapan Supir / Unit
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Car className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-400">
              {availableDrivers} / {activeVehicles}
            </span>
            <span className="text-xs text-slate-400 font-medium">Supir / Mobil Siap</span>
          </div>
        </div>

        {/* Driver Cash Custody */}
        <div
          onClick={() => onNavigate('finance')}
          className="bg-slate-800/80 border border-slate-700/80 p-5 rounded-xl hover:border-emerald-500/50 cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Kas di Tangan Supir
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white">
              Rp {totalCashHeld.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      {/* Active Trips Quick Timeline */}
      <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-white text-base flex items-center gap-2">
            <Plane className="w-4 h-4 text-sky-400" />
            <span>Jadwal Penjemputan & Trip Hari Ini</span>
          </h2>
          <button
            onClick={() => onNavigate('dispatch')}
            className="text-xs text-sky-400 hover:text-sky-300 font-medium"
          >
            Buka Simulator Dispatch →
          </button>
        </div>

        {trips.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">Belum ada trip aktif hari ini.</div>
        ) : (
          <div className="space-y-3">
            {trips.slice(0, 5).map((t) => (
              <div
                key={t.id}
                className="bg-slate-900/60 border border-slate-800 p-4 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-3 text-sm hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="px-2.5 py-1 bg-slate-800 rounded font-mono text-xs text-sky-400 font-bold">
                    {t.tripCode}
                  </div>
                  <div>
                    <div className="font-semibold text-white">
                      {t.pickupAddress} → {t.destinationAddress}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Jadwal Jemput: {new Date(t.scheduledPickupAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB • {t.tripType}
                      {t.flightNumber && ` • Penerbangan ${t.flightNumber}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs font-medium text-slate-300">
                      {t.driverName ? `${t.driverName} (${t.vehiclePlate || 'Unit MT'})` : 'Belum Ditugaskan'}
                    </div>
                    <div className="text-xs font-bold text-emerald-400">
                      Rp {t.agreedFareSnapshot?.toLocaleString('id-ID')}
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded font-semibold ${
                    t.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    t.status === 'ON_THE_WAY' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :
                    'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {t.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

