import 'package:flutter/material.dart';

enum AppLanguage {
  id(
    'id',
    'Bahasa Indonesia',
    'ID',
    '🇮🇩',
    'Bahasa operasional harian armada Medan',
  ),
  en(
    'en',
    'English',
    'EN',
    '🇬🇧',
    'International operational & dispatch language',
  );

  final String code;
  final String label;
  final String shortLabel;
  final String flag;
  final String subtitle;

  const AppLanguage(
    this.code,
    this.label,
    this.shortLabel,
    this.flag,
    this.subtitle,
  );

  Locale get locale => Locale(code);

  static AppLanguage fromCode(String? code) {
    return switch (code?.toLowerCase()) {
      'en' => AppLanguage.en,
      _ => AppLanguage.id, // Default to Bahasa Indonesia
    };
  }
}

class AppStrings {
  final AppLanguage language;

  const AppStrings(this.language);

  bool get isEnglish => language == AppLanguage.en;

  static AppStrings of(AppLanguage lang) => AppStrings(lang);

  // --- Common & Shell Labels ---
  String get appTitle => 'Mandiri Transport Medan';
  String get switchAccount => isEnglish ? 'Switch Account' : 'Ganti Akun';
  String get syncNow => isEnglish ? 'Sync Now' : 'Sinkron Sekarang';
  String get quickBooking => isEnglish ? '+ Quick Booking' : '+ Booking Cepat';
  String get online => 'Online';
  String get offline => 'Offline';
  String queueCount(int count) =>
      isEnglish ? '$count queued' : '$count antrean';
  String undoWithSeconds(int sec) =>
      isEnglish ? 'UNDO (${sec}s)' : 'URUNGKAN ($sec dtk)';
  String get statusUpdated =>
      isEnglish ? 'Status updated: ' : 'Status diperbarui: ';
  String get cancel => isEnglish ? 'Cancel' : 'Batal';
  String get close => isEnglish ? 'Close' : 'Tutup';
  String get save => isEnglish ? 'Save' : 'Simpan';
  String get active => isEnglish ? 'ACTIVE' : 'AKTIF';
  String get filterAll => isEnglish ? 'All' : 'Semua';

  // --- Owner Bottom Navigation ---
  String get tabDashboard => isEnglish ? 'Dashboard' : 'Beranda';
  String get tabDispatch => isEnglish ? 'Dispatch' : 'Jadwal';
  String get tabCustomers => isEnglish ? 'Customers' : 'Pelanggan';
  String get tabFinance => isEnglish ? 'Finance' : 'Keuangan';
  String get tabBi => isEnglish ? 'BI Analytics' : 'Analitik BI';

  // --- Driver Shell ---
  String get tabActiveTasks => isEnglish ? 'Active Trips' : 'Tugas Aktif';
  String get tabCustodyAndHistory =>
      isEnglish ? 'Cash & History' : 'Kas & Riwayat';
  String get driverOperationalMode =>
      isEnglish ? 'Driver Operational Mode' : 'Mode Operasional Supir';
  String get readyToDrive => isEnglish ? 'Available' : 'Siap Jalan';
  String get noActiveTripsTitle =>
      isEnglish ? 'No Active Trips Right Now' : 'Tidak Ada Tugas Aktif Saat Ini';
  String get noActiveTripsSubtitle => isEnglish
      ? 'All trips are completed or unassigned.'
      : 'Semua perjalanan telah selesai atau belum ada tugas baru.';
  String get totalCashHeldByDriver =>
      isEnglish ? 'Total Cash in Hand:' : 'Total Kas Tunai di Tangan:';
  String get submitCashHandover =>
      isEnglish ? 'Submit Cash Handover to Owner' : 'Ajukan Setoran ke Pemilik';
  String get unhandedCashBreakdown => isEnglish
      ? 'Unhanded Cash Breakdown:'
      : 'Rincian Kas Tunai Belum Disetor:';
  String completedTripsHistory(int count) => isEnglish
      ? 'Completed Trips History ($count)'
      : 'Riwayat Perjalanan Selesai ($count)';

  // --- Login Screen ---
  String get loginHeaderTitle => 'MANDIRI TRANSPORT';
  String get loginHeaderSubtitle => isEnglish
      ? 'Medan Fleet Operations, Dispatch & Cash Accountability System'
      : 'Sistem Operasional, Dispatch & Kas Armada Medan';
  String get loginSelectAccount => isEnglish
      ? 'Select Operational Account (1-Tap Sign-in)'
      : 'Pilih Akun Operasional (1-Tap Masuk)';
  String get loginServerUrl => 'Server URL';
  String get loginOfflineModeActive =>
      isEnglish ? 'Local Offline Mode Active' : 'Mode Offline Lokal Aktif';
  String loginReadyToSync(String url) =>
      isEnglish ? 'Ready to Sync ($url)' : 'Siap Sinkron ($url)';
  String get loginScopeNotice => isEnglish
      ? 'Purely Operational & Cash Management'
      : 'Murni Manajemen Operasional & Kas';
  String get loginJwtToggle => isEnglish
      ? 'Sign in with Supabase JWT Token / Username'
      : 'Masuk dengan Token Supabase JWT / Username';

  // --- Theme & Language Control ---
  String get themeSelectorTitle =>
      isEnglish ? 'Select App Theme' : 'Pilih Tema Tampilan';
  String get themeSelectorSubtitle => isEnglish
      ? 'You decide your preferred theme. The app will never switch automatically without your choice.'
      : 'Anda bebas menentukan tema yang diinginkan. Aplikasi tidak akan beralih sendiri secara otomatis tanpa persetujuan Anda.';
  String get themeLightLabel => isEnglish ? 'Light Theme' : 'Tema Terang';
  String get themeLightDesc => isEnglish
      ? 'Clean, high-contrast display for daytime operations'
      : 'Tampilan bersih & kontras tinggi untuk operasional siang hari';
  String get themeDarkLabel => isEnglish ? 'Dark Theme' : 'Tema Gelap';
  String get themeDarkDesc => isEnglish
      ? 'Soft eye-friendly contrast for night and early 04:00 WIB KNO runs'
      : 'Kontras lembut nyaman mata untuk malam & subuh (KNO 04:00 WIB)';
  String get themeSystemLabel =>
      isEnglish ? 'Follow System Settings' : 'Ikuti Pengaturan HP';
  String get themeSystemDesc => isEnglish
      ? 'Only switches automatically if you select this option'
      : 'Hanya beralih otomatis jika opsi ini Anda pilih';

  String get languageSelectorTitle =>
      isEnglish ? 'Select App Language' : 'Pilih Bahasa Aplikasi';
  String get languageSelectorSubtitle => isEnglish
      ? 'Choose between Bahasa Indonesia and English. Your preference is saved on this device.'
      : 'Pilih antara Bahasa Indonesia dan English. Pengaturan disimpan permanen di perangkat ini.';
  String get languageSettingsCardTitle => isEnglish
      ? 'Language Settings (Bilingual: ID / EN)'
      : 'Pengaturan Bahasa (Bilingual: ID / EN)';
  String get languageActiveLabel =>
      isEnglish ? 'Active Language' : 'Bahasa Aktif';
  String get changeLanguageButton =>
      isEnglish ? 'Change Language...' : 'Ubah Pilihan Bahasa...';
  String get toggleLanguageButton =>
      isEnglish ? 'Switch to Bahasa Indonesia' : 'Switch to English';

  String themeChangedTo(String label) =>
      isEnglish ? 'Theme changed to: $label' : 'Tema diatur ke: $label';
  String languageChangedTo(String label) =>
      isEnglish ? 'Language changed to: $label' : 'Bahasa diatur ke: $label';

  // --- Today's Flight Highlight Section ---
  String todayFlightsOwner(int count) => isEnglish
      ? "Today's Flight Schedule ($count)"
      : 'Jadwal Penerbangan Hari Ini ($count)';
  String todayFlightsDriver(int count) => isEnglish
      ? "My Assigned Flights Today ($count)"
      : 'Penerbangan Tugas Saya Hari Ini ($count)';
  String get flightTimeSubtitle => isEnglish
      ? 'Medan Local Time (WIB) • Track flight updates & landings'
      : 'Waktu Lokal Medan (WIB) • Pantau perubahan jadwal & pendaratan';
  String get scheduledArrival => isEnglish ? 'SCHEDULED' : 'JADWAL RESMI';
  String get estimatedArrival => isEnglish ? 'ESTIMATED' : 'ESTIMASI KINI';
  String get actualArrival => isEnglish ? 'ACTUAL LANDED' : 'AKTUAL TIBA';
  String get detailAndSignboard =>
      isEnglish ? 'Detail & Signboard' : 'Detail & Papan';
  String get openSignboard =>
      isEnglish ? 'Open KNO Signboard' : 'Buka Layar Papan Nama (KNO)';
  String get openMaps => isEnglish ? 'Open Google Maps' : 'Buka Google Maps';
  String get openWhatsapp =>
      isEnglish ? 'Open WhatsApp Chat' : 'Buka Chat WhatsApp';

  // --- Operational Status Mappings ---
  String tripStatus(String status) => switch (status) {
    'UNASSIGNED' => isEnglish ? 'Unassigned' : 'Belum Ditugaskan',
    'ASSIGNED' => isEnglish ? 'Assigned' : 'Ditugaskan',
    'ACCEPTED' => isEnglish ? 'Accepted' : 'Tugas Diterima',
    'ON_THE_WAY' => isEnglish ? 'On The Way' : 'Menuju Lokasi Jemput',
    'ARRIVED' => isEnglish ? 'Arrived at Pickup' : 'Tiba di Lokasi',
    'PASSENGER_ONBOARD' =>
      isEnglish ? 'Passenger Onboard' : 'Penumpang di Mobil',
    'COMPLETED' => isEnglish ? 'Completed' : 'Selesai',
    'CANCELLED' => isEnglish ? 'Cancelled' : 'Dibatalkan',
    'NO_SHOW' => isEnglish ? 'Passenger No-Show' : 'Penumpang Tidak Hadir',
    _ => status,
  };

  String tripType(String type) => switch (type) {
    'AIRPORT_PICKUP' =>
      isEnglish ? 'Airport Pickup (KNO)' : 'Jemput Bandara (KNO)',
    'AIRPORT_DROPOFF' =>
      isEnglish ? 'Airport Dropoff (KNO)' : 'Antar Bandara (KNO)',
    'LOCAL' => isEnglish ? 'Medan City Ride' : 'Dalam Kota Medan',
    'INTERCITY' => isEnglish ? 'Intercity (North Sumatra)' : 'Antar Kota (Sumut)',
    'HOURLY_CHARTER' =>
      isEnglish ? 'Hourly Charter' : 'Charter Per Jam',
    'FULL_DAY_CHARTER' =>
      isEnglish ? 'Full Day Charter' : 'Charter Harian',
    'ROUND_TRIP' => isEnglish ? 'Round Trip (PP)' : 'Pulang-Pergi (PP)',
    'MULTI_STOP_CHARTER' =>
      isEnglish ? 'Multi-Stop Charter' : 'Charter Multi-Titik',
    _ => type,
  };

  String paymentStatus(String status) => switch (status) {
    'PAID' => isEnglish ? 'Paid' : 'Lunas',
    'PARTIALLY_PAID' => isEnglish ? 'Deposit / Partial' : 'DP / Sebagian',
    'UNPAID' => isEnglish ? 'Unpaid' : 'Belum Bayar',
    'OVERPAID' => isEnglish ? 'Overpaid' : 'Lebih Bayar',
    'REFUNDED' => isEnglish ? 'Refunded' : 'Refund',
    _ => status,
  };

  String cashCustody(String status) => switch (status) {
    'HELD_BY_DRIVER' => isEnglish ? 'Held by Driver' : 'Tunai di Supir',
    'PARTIALLY_HANDED_OVER' =>
      isEnglish ? 'Partially Handed Over' : 'Disetor Sebagian',
    'HANDED_OVER_CONFIRMED' =>
      isEnglish ? 'Handover Confirmed' : 'Setoran Diterima',
    'DISPUTED' => isEnglish ? 'Disputed / Under Review' : 'Selisih / Ditinjau',
    'NO_DRIVER_CASH_DUE' =>
      isEnglish ? 'No Driver Cash Due' : 'Tidak Ada Kas Supir',
    _ => status,
  };

  String driverAvailability(String status) => switch (status) {
    'AVAILABLE' => isEnglish ? 'Available' : 'Siap Jalan',
    'ON_LEAVE' => isEnglish ? 'On Leave' : 'Izin / Cuti',
    'UNAVAILABLE' => isEnglish ? 'Unavailable' : 'Tidak Aktif',
    'TEMPORARILY_UNAVAILABLE' =>
      isEnglish ? 'Resting' : 'Istirahat Sementara',
    _ => status,
  };

  String lostFoundStatus(String status) => switch (status) {
    'FOUND' => isEnglish ? 'Newly Found' : 'Baru Ditemukan',
    'CONTACTING_CUSTOMER' =>
      isEnglish ? 'Contacting Guest' : 'Menghubungi Tamu',
    'RETURNED' => isEnglish ? 'Returned to Owner' : 'Sudah Dikembalikan',
    'STORED' => isEnglish ? 'Stored in Garage' : 'Disimpan di Garasi',
    'UNRESOLVED' => isEnglish ? 'Unresolved' : 'Belum Selesai',
    _ => status,
  };
}

