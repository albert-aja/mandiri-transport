import React from 'react';
import { BarChart3, TrendingUp, Calendar, Award, Car, CheckCircle2, FileText, Download } from 'lucide-react';

export const ReportsView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Laporan & Analitik Operasional</h1>
          <p className="text-sm text-gray-500 mt-1">
            Ringkasan kinerja armada, utilitas driver, rute terpopuler, dan volume perjalanan bulanan.
          </p>
        </div>
        <button
          onClick={() => alert('Laporan operasional bulan berjalan telah disiapkan untuk diunduh.')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition shadow-sm"
        >
          <Download className="w-4 h-4" />
          Ekspor Ringkasan (CSV/PDF)
        </button>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>Trip Selesai Bulan Ini</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">142 Trip</div>
          <div className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +14% dibanding bulan lalu
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>Tingkat Ketepatan Waktu</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">97.8%</div>
          <div className="text-xs text-blue-600 font-medium mt-1">
            Buffer 30 menit jemput efektif
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>Rata-Rata Utilisasi Armada</span>
            <Car className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">81.4%</div>
          <div className="text-xs text-gray-500 mt-1">
            6 dari 7 kendaraan aktif harian
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>Pelanggan Repeat Order</span>
            <Award className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">68.2%</div>
          <div className="text-xs text-purple-600 font-medium mt-1">
            Pelanggan langganan bandara rutin
          </div>
        </div>
      </div>

      {/* Route Performance Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Distribusi Rute Operasional Terpopuler
          </h2>
          <p className="text-xs text-gray-500 mb-6">Persentase kontribusi rute perjalanan terhadap seluruh order.</p>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                <span>Bandara Kualanamu (KNO) &larr;&rarr; Kota Medan</span>
                <span>58% (82 trip)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '58%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                <span>Charter Harian Medan & Wisata Sumut (Berastagi/Tobali)</span>
                <span>24% (34 trip)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: '24%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                <span>Rute Antarkota (Medan - Pematang Siantar / Tebing Tinggi)</span>
                <span>14% (20 trip)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className="bg-purple-600 h-2.5 rounded-full" style={{ width: '14%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                <span>Perjalanan Khusus Lainnya / Drop-Off Kilat</span>
                <span>4% (6 trip)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: '4%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Performing Drivers */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600" />
            Kinerja Pengemudi Terbaik Bulan Ini
          </h2>
          <p className="text-xs text-gray-500 mb-6">Penyelesaian trip tertinggi dan akurasi setoran kas harian.</p>

          <div className="space-y-3">
            {[
              { name: 'Budi Santoso', code: 'DRV-001', trips: 36, onTime: '99%', rating: '5.0' },
              { name: 'Agus Pratama', code: 'DRV-002', trips: 32, onTime: '98%', rating: '4.9' },
              { name: 'Rudi Hartono', code: 'DRV-003', trips: 29, onTime: '97%', rating: '4.9' },
              { name: 'Doni Siregar', code: 'DRV-004', trips: 26, onTime: '96%', rating: '4.8' },
            ].map((d, idx) => (
              <div key={d.code} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{d.name}</div>
                    <div className="text-xs text-gray-500">{d.code} • Ketepatan: {d.onTime}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">{d.trips} Trip</div>
                  <div className="text-xs text-emerald-600 font-medium">Rating: {d.rating} &starf;</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

