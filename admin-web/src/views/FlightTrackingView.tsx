import React, { useMemo } from 'react';
import { FlightAwareResearchConsole } from '../components/FlightAwareResearchConsole';
import { FlightAwareResearchApiClient } from '../api/flightAwareResearchApi';
import { Plane, Info } from 'lucide-react';

export const FlightTrackingView: React.FC = () => {
  const flightApiClient = useMemo(() => {
    return new FlightAwareResearchApiClient(
      '/api/v1/integrations/flightaware',
      () => localStorage.getItem('mt_admin_token')
    );
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pelacakan Penerbangan & Riset FlightAware</h1>
          <p className="text-sm text-gray-500 mt-1">
            Pantau jadwal kedatangan pesawat di Bandara Internasional Kualanamu (KNO) untuk sinkronisasi penjemputan penumpang.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold border border-blue-200">
          <Plane className="w-4 h-4" />
          Kualanamu Hub (WIMM / KNO)
        </div>
      </div>

      <div className="p-4 bg-sky-50 border border-sky-200 rounded-xl text-sky-800 text-xs flex items-start gap-3">
        <Info className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-sm text-sky-900">Sinkronisasi Waktu Jemput Otomatis</div>
          <div className="mt-0.5 leading-relaxed">
            Jika pelanggan memasukkan nomor penerbangan (contoh: <code>GA-190</code>, <code>JT-380</code>, <code>QZ-123</code>), sistem akan memetakan perkiraan waktu mendarat (ETA) ke jadwal penjemputan driver agar driver tidak menunggu terlalu lama di bandara atau terlambat menyambut tamu.
          </div>
        </div>
      </div>

      {/* Embed FlightAware Research Console */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <FlightAwareResearchConsole apiClient={flightApiClient} />
      </div>
    </div>
  );
};
