import React, { useEffect, useState } from 'react';
import { opsApi } from './api/client';
import {
  LayoutDashboard,
  Inbox,
  CalendarCheck,
  Calendar,
  Users,
  Car,
  Wallet,
  BarChart3,
  Plane,
  PlusCircle,
  ShieldCheck,
  Menu,
  X,
  Bell,
  ChevronRight,
} from 'lucide-react';

import { DashboardView } from './views/DashboardView';
import { BookingRequestInboxView } from './views/BookingRequestInboxView';
import { BookingManagementView } from './views/BookingManagementView';
import { DispatchSchedulingView } from './views/DispatchSchedulingView';
import { CustomerManagementView } from './views/CustomerManagementView';
import { FleetDriverView } from './views/FleetDriverView';
import { FinancialManagementView } from './views/FinancialManagementView';
import { ReportsView } from './views/ReportsView';
import { FlightTrackingView } from './views/FlightTrackingView';

type ViewType =
  | 'dashboard'
  | 'inbox'
  | 'bookings'
  | 'dispatch'
  | 'customers'
  | 'fleet'
  | 'finance'
  | 'reports'
  | 'flight';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [pendingRequestsCount, setPendingRequestsCount] = useState<number>(0);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [backendReady, setBackendReady] = useState<boolean>(false);

  // Auto dev-login on startup to ensure Bearer token is present
  useEffect(() => {
    const initAuth = async () => {
      try {
        await opsApi.devLogin('hendra');
        setBackendReady(true);
        refreshInboxCount();
      } catch (e) {
        console.warn('Backend dev-login fallback or offline mode', e);
        setBackendReady(true);
      }
    };
    initAuth();
  }, []);

  const refreshInboxCount = async () => {
    try {
      const requests = await opsApi.listBookingRequests('PENDING');
      setPendingRequestsCount(requests.length);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshInboxCount();
  }, [currentView]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Utama', icon: LayoutDashboard },
    {
      id: 'inbox',
      label: 'Kotak Masuk Permintaan',
      icon: Inbox,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined,
      badgeColor: 'bg-amber-500 text-white',
    },
    { id: 'bookings', label: 'Daftar Booking Operasional', icon: CalendarCheck },
    { id: 'dispatch', label: 'Penjadwalan & Dispatch', icon: Calendar },
    { id: 'customers', label: 'Direktori Pelanggan', icon: Users },
    { id: 'fleet', label: 'Armada & Driver', icon: Car },
    { id: 'finance', label: 'Keuangan & Kas Fisik', icon: Wallet },
    { id: 'reports', label: 'Laporan & Analitik', icon: BarChart3 },
    { id: 'flight', label: 'Riset Penerbangan (KNO)', icon: Plane },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-slate-900 text-white flex flex-col transition-all duration-300 fixed inset-y-0 left-0 z-30 shadow-xl`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-md flex-shrink-0">
              MT
            </div>
            {sidebarOpen && (
              <div className="whitespace-nowrap">
                <div className="font-bold text-sm tracking-wide text-white">MANDIRI TRANSPORT</div>
                <div className="text-[10px] text-blue-400 font-medium tracking-wider">MANAGEMENT WEB</div>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as ViewType)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {sidebarOpen && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}
                {sidebarOpen && item.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor || 'bg-blue-500'}`}>
                    {item.badge}
                  </span>
                )}
                {!sidebarOpen && item.badge !== undefined && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 absolute top-2 right-2"></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-xs flex-shrink-0">
              HW
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-white truncate">Hendra Wijaya</div>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-3 h-3" /> Owner (Akses Penuh)
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-20 flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="font-semibold text-gray-900">Mandiri Transport</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-blue-600 font-medium capitalize">
              {navItems.find((n) => n.id === currentView)?.label}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick 30s Booking Button */}
            <button
              onClick={() => setCurrentView('bookings')}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>30s Quick Booking (Owner)</span>
            </button>

            {/* Notification indicator */}
            <button
              onClick={() => setCurrentView('inbox')}
              className="relative p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
              title="Kotak Masuk Permintaan Customer"
            >
              <Bell className="w-5 h-5" />
              {pendingRequestsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-amber-500 rounded-full ring-2 ring-white"></span>
              )}
            </button>

            <div className="h-5 w-px bg-gray-200"></div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-medium text-gray-600">Sistem Aktif</span>
            </div>
          </div>
        </header>

        {/* View Container */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {currentView === 'dashboard' && (
            <DashboardView onNavigate={(tab) => setCurrentView(tab as ViewType)} />
          )}
          {currentView === 'inbox' && <BookingRequestInboxView />}
          {currentView === 'bookings' && <BookingManagementView />}
          {currentView === 'dispatch' && <DispatchSchedulingView />}
          {currentView === 'customers' && <CustomerManagementView />}
          {currentView === 'fleet' && <FleetDriverView />}
          {currentView === 'finance' && <FinancialManagementView />}
          {currentView === 'reports' && <ReportsView />}
          {currentView === 'flight' && <FlightTrackingView />}
        </main>
      </div>
    </div>
  );
};
export default App;
