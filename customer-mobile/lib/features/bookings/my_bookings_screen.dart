import 'package:flutter/material.dart';
import '../../core/api/api_client.dart';
import '../../core/models/customer_models.dart';
import '../../core/theme/app_theme.dart';
import 'package:intl/intl.dart';

class CustomerMyBookingsScreen extends StatefulWidget {
  final CustomerApiClient apiClient;

  const CustomerMyBookingsScreen({
    super.key,
    required this.apiClient,
  });

  @override
  State<CustomerMyBookingsScreen> createState() => _CustomerMyBookingsScreenState();
}

class _CustomerMyBookingsScreenState extends State<CustomerMyBookingsScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  List<BookingRequestItem> _allRequests = [];
  List<CustomerActiveBooking> _activeBookings = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() => _loading = true);
    try {
      final reqs = await widget.apiClient.listMyBookingRequests();
      final actives = await widget.apiClient.listMyBookings();
      if (mounted) {
        setState(() {
          _allRequests = reqs;
          _activeBookings = actives;
        });
      }
    } catch (_) {
      // offline / mock fallback
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  List<BookingRequestItem> get _pendingRequests =>
      _allRequests.where((r) => r.status == 'PENDING').toList();

  List<BookingRequestItem> get _historyRequests =>
      _allRequests.where((r) => r.status == 'REJECTED' || r.status == 'CANCELLED').toList();

  void _showBookingDetail(BookingRequestItem req) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(
          'Detail Permintaan #${req.requestCode}',
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
        ),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              _detailRow('Status', req.status),
              if (req.rejectionReason != null)
                _detailRow('Alasan Penolakan', req.rejectionReason!, isAlert: true),
              _detailRow('Jadwal Jemput', DateFormat('d MMM yyyy • HH:mm').format(req.requestedPickupAt)),
              _detailRow('Titik Jemput', req.pickupAddress),
              _detailRow('Tujuan', req.destinationAddress),
              _detailRow('Penumpang / Bagasi', '${req.passengerCount} Penumpang • ${req.luggageCount} Koper'),
              if (req.flightNumber != null) _detailRow('Penerbangan', req.flightNumber!),
              if (req.agreedFare != null)
                _detailRow('Tarif Disepakati', 'Rp ${NumberFormat('#,###', 'id_ID').format(req.agreedFare)}')
              else if (req.estimatedFare != null)
                _detailRow('Estimasi Awal', 'Rp ${NumberFormat('#,###', 'id_ID').format(req.estimatedFare)}'),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Tutup'),
          ),
        ],
      ),
    );
  }

  void _showActiveBookingDetail(CustomerActiveBooking booking) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(
          'Pesanan #${booking.bookingCode}',
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
        ),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              _detailRow('Status Perjalanan', booking.status),
              _detailRow('Jadwal Jemput', DateFormat('d MMM yyyy • HH:mm').format(booking.requestedPickupAt)),
              _detailRow('Penjemputan', booking.pickupAddress),
              _detailRow('Tujuan', booking.destinationAddress),
              _detailRow('Tarif Perjalanan', 'Rp ${NumberFormat('#,###', 'id_ID').format(booking.agreedFare)}'),
              const Divider(height: 24),
              const Text('Informasi Pengemudi & Mobil:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
              const SizedBox(height: 6),
              _detailRow('Nama Sopir', booking.driverName ?? 'Akan dihubungi segera'),
              if (booking.driverPhone != null)
                _detailRow('No. Telp Sopir', booking.driverPhone!),
              _detailRow('Armada Kendaraan', '${booking.vehiclePlate ?? "Mandiri Transport"} (${booking.vehicleModel ?? "MPV"})'),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Tutup'),
          ),
        ],
      ),
    );
  }

  Widget _detailRow(String label, String value, {bool isAlert = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontSize: 11, color: CustomerAppTheme.textMuted)),
          Text(
            value,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: isAlert ? Colors.red : CustomerAppTheme.textDark,
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Daftar Pesanan & Permintaan'),
        bottom: TabBar(
          controller: _tabController,
          labelColor: Colors.white,
          unselectedLabelColor: Colors.white60,
          indicatorColor: Colors.white,
          tabs: [
            Tab(text: 'Menunggu (${_pendingRequests.length})'),
            Tab(text: 'Aktif (${_activeBookings.length})'),
            Tab(text: 'Riwayat (${_historyRequests.length})'),
          ],
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadData,
              child: TabBarView(
                controller: _tabController,
                children: [
                  // Tab 1: Menunggu Konfirmasi
                  _buildPendingTab(),
                  // Tab 2: Pesanan Aktif
                  _buildActiveTab(),
                  // Tab 3: Riwayat
                  _buildHistoryTab(),
                ],
              ),
            ),
    );
  }

  Widget _buildPendingTab() {
    if (_pendingRequests.isEmpty) {
      return const _EmptyPlaceholder(
        icon: Icons.hourglass_empty_rounded,
        title: 'Tidak Ada Permintaan Menunggu',
        subtitle: 'Semua permintaan booking telah ditindaklanjuti atau Anda belum mengajukan pesanan baru.',
      );
    }
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _pendingRequests.length,
      itemBuilder: (ctx, i) {
        final r = _pendingRequests[i];
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      r.requestCode,
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFEF3C7),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: const Text(
                        'Menunggu Review Owner',
                        style: TextStyle(
                          color: Color(0xFFB45309),
                          fontWeight: FontWeight.w600,
                          fontSize: 11,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  '${r.pickupAddress} ➔ ${r.destinationAddress}',
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w500),
                ),
                const SizedBox(height: 6),
                Text(
                  'Jemput: ${DateFormat('d MMM yyyy, HH:mm').format(r.requestedPickupAt)}',
                  style: const TextStyle(fontSize: 12, color: CustomerAppTheme.textMuted),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Estimasi: Rp ${NumberFormat('#,###', 'id_ID').format(r.estimatedFare ?? 0)}',
                      style: const TextStyle(fontWeight: FontWeight.bold, color: CustomerAppTheme.primaryNavy),
                    ),
                    OutlinedButton(
                      onPressed: () => _showBookingDetail(r),
                      style: OutlinedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        minimumSize: Size.zero,
                        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      ),
                      child: const Text('Detail', style: TextStyle(fontSize: 12)),
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildActiveTab() {
    if (_activeBookings.isEmpty) {
      return const _EmptyPlaceholder(
        icon: Icons.directions_car_outlined,
        title: 'Belum Ada Pesanan Berjalan',
        subtitle: 'Pesanan yang telah dikonfirmasi dan siap diberangkatkan akan tampil di sini.',
      );
    }
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _activeBookings.length,
      itemBuilder: (ctx, i) {
        final b = _activeBookings[i];
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      b.bookingCode,
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: const Color(0xFFD1FAE5),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        b.status,
                        style: const TextStyle(
                          color: Color(0xFF065F46),
                          fontWeight: FontWeight.w600,
                          fontSize: 11,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  '${b.pickupAddress} ➔ ${b.destinationAddress}',
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w500),
                ),
                const SizedBox(height: 6),
                Text(
                  'Jemput: ${DateFormat('d MMM yyyy, HH:mm').format(b.requestedPickupAt)}',
                  style: const TextStyle(fontSize: 12, color: CustomerAppTheme.textMuted),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Tarif: Rp ${NumberFormat('#,###', 'id_ID').format(b.agreedFare)}',
                      style: const TextStyle(fontWeight: FontWeight.bold, color: CustomerAppTheme.primaryNavy),
                    ),
                    ElevatedButton(
                      onPressed: () => _showActiveBookingDetail(b),
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                        minimumSize: Size.zero,
                        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      ),
                      child: const Text('Lihat Sopir & Mobil', style: TextStyle(fontSize: 12)),
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildHistoryTab() {
    if (_historyRequests.isEmpty) {
      return const _EmptyPlaceholder(
        icon: Icons.history_rounded,
        title: 'Belum Ada Riwayat Perjalanan',
        subtitle: 'Daftar perjalanan yang selesai atau dibatalkan akan tersimpan di sini.',
      );
    }
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _historyRequests.length,
      itemBuilder: (ctx, i) {
        final r = _historyRequests[i];
        final isRejected = r.status == 'REJECTED';
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(r.requestCode, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: isRejected ? const Color(0xFFFEE2E2) : const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        isRejected ? 'Ditolak: ${r.rejectionReason ?? "Jadwal Penuh"}' : r.status,
                        style: TextStyle(
                          color: isRejected ? const Color(0xFF991B1B) : const Color(0xFF475569),
                          fontWeight: FontWeight.w600,
                          fontSize: 11,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text('${r.pickupAddress} ➔ ${r.destinationAddress}', style: const TextStyle(fontSize: 13)),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _EmptyPlaceholder extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;

  const _EmptyPlaceholder({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 56, color: const Color(0xFFCBD5E1)),
            const SizedBox(height: 16),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: CustomerAppTheme.textDark,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              subtitle,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 13, color: CustomerAppTheme.textMuted),
            ),
          ],
        ),
      ),
    );
  }
}

