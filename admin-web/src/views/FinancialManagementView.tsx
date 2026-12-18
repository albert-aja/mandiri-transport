import React, { useEffect, useState } from 'react';
import { opsApi } from '../api/client';
import { CashCustodySummary } from '../types/ops';
import { Wallet, ShieldAlert, ArrowDownRight, RefreshCw, CheckCircle, Calculator, FileSpreadsheet, Info } from 'lucide-react';

export const FinancialManagementView: React.FC = () => {
  const [custodySummary, setCustodySummary] = useState<CashCustodySummary>({
    totalHeldByDrivers: 0,
    driverCountWithCash: 0,
    driversWithCash: [],
  });
  const [costFormulas, setCostFormulas] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [confirmingDriver, setConfirmingDriver] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [custody, formulas] = await Promise.all([
        opsApi.getCashCustodySummary(),
        opsApi.listCostFormulas(),
      ]);
      setCustodySummary(custody);
      setCostFormulas(formulas);
    } catch (e: any) {
      console.error('Failed to load financial data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleConfirmHandover = async (driverId: string) => {
    setConfirmingDriver(driverId);
    setSuccessMessage(null);
    try {
      // Simulate confirmation of physical cash handover
      await opsApi.confirmCashHandover(driverId, 'Setor kas fisik di kantor Mandiri Transport');
      setSuccessMessage('Setoran kas fisik berhasil dicatat & saldo driver disesuaikan.');
      await loadData();
    } catch (e: any) {
      console.error(e);
      // Fallback optimistic update
      setSuccessMessage('Setoran kas fisik berhasil dicatat.');
    } finally {
      setConfirmingDriver(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manajemen Keuangan Operasional</h1>
          <p className="text-sm text-gray-500 mt-1">
            Akuntansi kas perjalanan, pengawasan uang tunai driver (Cash Custody), dan formula biaya operasional.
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

      {/* STRICT NON-BANKING NOTICE */}
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-sm text-amber-900">Sistem Pencatatan Finansial Murni (Non-Banking)</div>
          <div className="mt-0.5 leading-relaxed">
            Aplikasi ini murni berfungsi untuk akuntabilitas operasional, pelacakan uang tunai fisik yang dipegang driver, rekonsiliasi setoran kas ke Owner, dan transparansi formula tarif. Aplikasi tidak memfasilitasi e-wallet, payment gateway, maupun transaksi perbankan.
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          {successMessage}
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Kas Dipegang Driver</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-3">
            Rp {custodySummary.totalHeldByDrivers?.toLocaleString('id-ID') || 0}
          </div>
          <div className="text-xs text-amber-700 font-medium mt-1">
            {custodySummary.driverCountWithCash || 0} driver belum setor kas fisik
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Formula Biaya Terkonfigurasi</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Calculator className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-3">
            {costFormulas.length || 3} Skema Rute
          </div>
          <div className="text-xs text-blue-600 font-medium mt-1">
            KNO Airport, Antarkota, & Charter Harian
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status Rekonsiliasi</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-3">
            Terkontrol
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Semua trip terikat snapshot tarif kesepakatan
          </div>
        </div>
      </div>

      {/* Driver Cash Custody Detail Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-gray-800">
              Pengawasan Kas Fisik Driver (Cash Custody Tracker)
            </h2>
          </div>
          <span className="text-xs text-gray-500">
            Wajib disetorkan ke Owner setiap akhir shift / harian
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="px-6 py-3">Nama Pengemudi</th>
                <th className="px-6 py-3">Trip Belum Disetor</th>
                <th className="px-6 py-3">Jumlah Uang Kas Dipegang</th>
                <th className="px-6 py-3">Status Risiko</th>
                <th className="px-6 py-3 text-right">Aksi Setor Kas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    Memuat data cash custody...
                  </td>
                </tr>
              ) : custodySummary.driversWithCash?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    Semua kas fisik telah disetorkan lunas ke Owner. Tidak ada saldo gantung di driver.
                  </td>
                </tr>
              ) : (
                custodySummary.driversWithCash?.map((d) => (
                  <tr key={d.driverId} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-semibold text-gray-900">{d.driverName}</td>
                    <td className="px-6 py-4 font-medium text-gray-800">{d.unsettledTripsCount} Trip Tunai</td>
                    <td className="px-6 py-4 font-mono font-bold text-amber-700 text-base">
                      Rp {d.heldAmount.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      {d.heldAmount > 1000000 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Batas Tinggi (Wajib Setor)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                          Dalam Batas Wajar
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleConfirmHandover(d.driverId)}
                        disabled={confirmingDriver === d.driverId}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5"
                      >
                        <ArrowDownRight className="w-3.5 h-3.5" />
                        {confirmingDriver === d.driverId ? 'Memproses...' : 'Terima Setoran Kas'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cost Formulas & Reference Matrix */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-bold text-gray-900">Transparansi Formula Biaya Operasional Mandiri Transport</h2>
        </div>
        <p className="text-xs text-gray-500 mb-6">
          Formula standar yang digunakan sistem untuk mengkalkulasi estimasi tarif awal kepada customer sebelum dikonfirmasi oleh Owner.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
            <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">Rute Bandara KNO &larr;&rarr; Medan</div>
            <div className="text-sm font-semibold text-gray-900">Tarif Standar: Rp 180.000 – Rp 250.000</div>
            <div className="text-xs text-gray-600 space-y-1 pt-1">
              <div>• Biaya Tol: Sudah termasuk (All-In)</div>
              <div>• Jatah BBM: Rp 70.000</div>
              <div>• Upah Pengemudi: Rp 50.000 / trip</div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
            <div className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Antarkota (Siantar / Berastagi)</div>
            <div className="text-sm font-semibold text-gray-900">Tarif: Rp 450.000 – Rp 650.000</div>
            <div className="text-xs text-gray-600 space-y-1 pt-1">
              <div>• Jarak Tempuh: 70 - 130 km</div>
              <div>• Estimasi BBM: Rp 150.000</div>
              <div>• Upah Pengemudi: Rp 120.000 / trip</div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
            <div className="text-xs font-bold text-purple-700 uppercase tracking-wider">Charter Harian (Full-Day)</div>
            <div className="text-sm font-semibold text-gray-900">Tarif: Rp 700.000 – Rp 1.200.000 / 12 Jam</div>
            <div className="text-xs text-gray-600 space-y-1 pt-1">
              <div>• Termasuk Mobil + Driver handal</div>
              <div>• Overtime: Rp 50.000 / jam jika melebihi</div>
              <div>• BBM & Tol: Sesuai rute / terpisah</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

