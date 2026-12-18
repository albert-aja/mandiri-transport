import 'package:flutter/material.dart';
import '../../core/api/api_client.dart';
import '../../core/models/customer_models.dart';
import '../../core/theme/app_theme.dart';
import 'package:intl/intl.dart';

class CustomerHomeScreen extends StatefulWidget {
  final CustomerApiClient apiClient;
  final VoidCallback onNavigateToBookings;

  const CustomerHomeScreen({
    super.key,
    required this.apiClient,
    required this.onNavigateToBookings,
  });

  @override
  State<CustomerHomeScreen> createState() => _CustomerHomeScreenState();
}

class _CustomerHomeScreenState extends State<CustomerHomeScreen> {
  CustomerProfile? _profile;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    try {
      final p = await widget.apiClient.getProfile();
      if (mounted) setState(() => _profile = p);
    } catch (_) {
      // offline or mock
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _openBookingForm(String tripType, String title) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => _BookingRequestSheet(
        apiClient: widget.apiClient,
        tripType: tripType,
        serviceTitle: title,
        onSuccess: () {
          Navigator.pop(ctx);
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Permintaan booking berhasil dikirim! Menunggu konfirmasi Owner.'),
              backgroundColor: CustomerAppTheme.statusConfirmed,
            ),
          );
          widget.onNavigateToBookings();
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final displayName = _profile?.fullName ?? 'Pelanggan Mandiri';

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Selamat Datang,',
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.normal, color: Colors.white70),
            ),
            Text(
              displayName,
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.history_rounded),
            tooltip: 'Pesanan Saya',
            onPressed: widget.onNavigateToBookings,
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Welcome Banner Card
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [CustomerAppTheme.primaryNavy, CustomerAppTheme.accentCyan],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(20),
                boxShadow: [
                  BoxShadow(
                    color: CustomerAppTheme.primaryNavy.withOpacity(0.2),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.15),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: const Icon(Icons.flight_takeoff, color: Colors.white, size: 24),
                      ),
                      const SizedBox(width: 12),
                      const Expanded(
                        child: Text(
                          'Antar-Jemput Bandara & Antarkota',
                          style: TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                            fontSize: 16,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Pesan transportasi terpercaya dengan armada prima & pengemudi profesional. Tarif transparan, tepat waktu, dan aman.',
                    style: TextStyle(color: Colors.white70, fontSize: 13, height: 1.4),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Services Header
            const Text(
              'Pilih Layanan Perjalanan',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: CustomerAppTheme.textDark,
              ),
            ),
            const SizedBox(height: 4),
            const Text(
              'Pilih tipe perjalanan sesuai kebutuhan Anda:',
              style: TextStyle(fontSize: 13, color: CustomerAppTheme.textMuted),
            ),
            const SizedBox(height: 16),

            // Service 1: Airport KNO
            _ServiceCard(
              title: 'Antar-Jemput Bandara Kualanamu (KNO)',
              subtitle: 'Penjemputan tepat waktu sesuai jadwal penerbangan Anda. Termasuk biaya tol.',
              icon: Icons.local_airport_rounded,
              iconColor: const Color(0xFF0284C7),
              estimatedPrice: 'Mulai Rp 180.000',
              onTap: () => _openBookingForm('AIRPORT_TRANSFER', 'Antar-Jemput Bandara KNO'),
            ),
            const SizedBox(height: 12),

            // Service 2: Point to Point / Intercity
            _ServiceCard(
              title: 'Perjalanan Medan & Antarkota',
              subtitle: 'Layanan drop-off kota Medan, Siantar, Berastagi, Danau Toba, dan sekitarnya.',
              icon: Icons.directions_car_filled_rounded,
              iconColor: const Color(0xFF10B981),
              estimatedPrice: 'Mulai Rp 150.000',
              onTap: () => _openBookingForm('POINT_TO_POINT', 'Perjalanan Antarkota & Medan'),
            ),
            const SizedBox(height: 12),

            // Service 3: Full-Day Charter
            _ServiceCard(
              title: 'Charter Harian (Rental + Driver)',
              subtitle: 'Sewa mobil seharian penuh (12 Jam) untuk urusan dinas, keluarga, atau wisata.',
              icon: Icons.calendar_today_rounded,
              iconColor: const Color(0xFF8B5CF6),
              estimatedPrice: 'Mulai Rp 700.000 / hari',
              onTap: () => _openBookingForm('CHARTER', 'Charter Harian Mandiri Transport'),
            ),
            const SizedBox(height: 24),

            // Info Notice
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFFEFF6FF),
                border: Border.all(color: const Color(0xFFBFDBFE)),
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Row(
                children: [
                  Icon(Icons.verified_user_rounded, color: Color(0xFF2563EB), size: 24),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'Semua pemesanan dikonfirmasi langsung oleh Owner. Anda dapat mendiskusikan rute khusus sebelum armada diberangkatkan.',
                      style: TextStyle(fontSize: 12, color: Color(0xFF1E40AF), height: 1.3),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ServiceCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final IconData icon;
  final Color iconColor;
  final String estimatedPrice;
  final VoidCallback onTap;

  const _ServiceCard({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.iconColor,
    required this.estimatedPrice,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: Color(0xFFE2E8F0)),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: iconColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(icon, color: iconColor, size: 28),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.bold,
                        color: CustomerAppTheme.textDark,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      subtitle,
                      style: const TextStyle(
                        fontSize: 12,
                        color: CustomerAppTheme.textMuted,
                        height: 1.3,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        estimatedPrice,
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: iconColor,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const Icon(Icons.arrow_forward_ios_rounded, size: 16, color: Color(0xFF94A3B8)),
            ],
          ),
        ),
      ),
    );
  }
}

class _BookingRequestSheet extends StatefulWidget {
  final CustomerApiClient apiClient;
  final String tripType;
  final String serviceTitle;
  final VoidCallback onSuccess;

  const _BookingRequestSheet({
    required this.apiClient,
    required this.tripType,
    required this.serviceTitle,
    required this.onSuccess,
  });

  @override
  State<_BookingRequestSheet> createState() => _BookingRequestSheetState();
}

class _BookingRequestSheetState extends State<_BookingRequestSheet> {
  final _formKey = GlobalKey<FormState>();
  final _pickupController = TextEditingController();
  final _destinationController = TextEditingController();
  final _flightController = TextEditingController();
  final _notesController = TextEditingController();

  DateTime _pickupDateTime = DateTime.now().add(const Duration(hours: 2));
  int _passengerCount = 1;
  int _luggageCount = 1;
  String _vehiclePreference = 'AVANZA';
  bool _submitting = false;
  String? _error;

  double get _calculatedEstimatedFare {
    if (widget.tripType == 'AIRPORT_TRANSFER') {
      return _vehiclePreference == 'INNOVA' ? 260000 : 200000;
    } else if (widget.tripType == 'CHARTER') {
      return _vehiclePreference == 'INNOVA' ? 950000 : 750000;
    } else {
      return _vehiclePreference == 'INNOVA' ? 220000 : 170000;
    }
  }

  Future<void> _pickDateTime() async {
    final date = await showDatePicker(
      context: context,
      initialDate: _pickupDateTime,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 60)),
    );
    if (date == null) return;

    final time = await showTimePicker(
      context: context,
      initialTime: TimeOfDay.fromDateTime(_pickupDateTime),
    );
    if (time == null) return;

    setState(() {
      _pickupDateTime = DateTime(date.year, date.month, date.day, time.hour, time.minute);
    });
  }

  Future<void> _submitRequest() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _submitting = true;
      _error = null;
    });

    try {
      await widget.apiClient.submitBookingRequest(
        tripType: widget.tripType,
        requestedPickupAt: _pickupDateTime,
        pickupAddress: _pickupController.text.trim(),
        destinationAddress: _destinationController.text.trim(),
        passengerCount: _passengerCount,
        luggageCount: _luggageCount,
        vehiclePreference: _vehiclePreference,
        flightNumber: _flightController.text.trim().isEmpty ? null : _flightController.text.trim(),
        additionalNotes: _notesController.text.trim().isEmpty ? null : _notesController.text.trim(),
        estimatedFare: _calculatedEstimatedFare,
      );
      widget.onSuccess();
    } catch (e) {
      setState(() {
        _error = e.toString().replaceAll('Exception: ', '');
      });
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      height: MediaQuery.of(context).size.height * 0.88,
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      padding: EdgeInsets.only(
        top: 16,
        left: 20,
        right: 20,
        bottom: MediaQuery.of(context).viewInsets.bottom + 20,
      ),
      child: Form(
        key: _formKey,
        child: Column(
          children: [
            // Drag indicator
            Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: const Color(0xFFCBD5E1),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const SizedBox(height: 14),

            // Sheet Title
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    widget.serviceTitle,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: CustomerAppTheme.primaryNavy,
                    ),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
            const Divider(),

            Expanded(
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (_error != null) ...[
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFEF2F2),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: const Color(0xFFFCA5A5)),
                        ),
                        child: Text(_error!, style: const TextStyle(color: Colors.red, fontSize: 12)),
                      ),
                      const SizedBox(height: 12),
                    ],

                    // Pickup Address
                    TextFormField(
                      controller: _pickupController,
                      decoration: const InputDecoration(
                        labelText: 'Alamat / Lokasi Penjemputan',
                        hintText: 'Contoh: Hotel Arya Duta Medan / Jl. Gatot Subroto No. 12',
                        prefixIcon: Icon(Icons.location_on_outlined, color: Colors.blue),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Wajib diisi' : null,
                    ),
                    const SizedBox(height: 12),

                    // Destination Address
                    TextFormField(
                      controller: _destinationController,
                      decoration: const InputDecoration(
                        labelText: 'Tujuan Pengantaran',
                        hintText: 'Contoh: Bandara Kualanamu KNO Terminal Keberangkatan',
                        prefixIcon: Icon(Icons.flag_outlined, color: Colors.red),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Wajib diisi' : null,
                    ),
                    const SizedBox(height: 12),

                    // Date & Time Picker Button
                    InkWell(
                      onTap: _pickDateTime,
                      borderRadius: BorderRadius.circular(12),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                        decoration: BoxDecoration(
                          border: Border.all(color: const Color(0xFFCBD5E1)),
                          borderRadius: BorderRadius.circular(12),
                          color: Colors.white,
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Row(
                              children: [
                                const Icon(Icons.calendar_month, color: CustomerAppTheme.primaryNavy),
                                const SizedBox(width: 10),
                                Text(
                                  DateFormat('EEEE, d MMM yyyy • HH:mm', 'id_ID').format(_pickupDateTime),
                                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                                ),
                              ],
                            ),
                            const Text('Ubah', style: TextStyle(color: Colors.blue, fontWeight: FontWeight.bold, fontSize: 12)),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),

                    // Flight Number (optional/relevant for airport)
                    if (widget.tripType == 'AIRPORT_TRANSFER') ...[
                      TextFormField(
                        controller: _flightController,
                        decoration: const InputDecoration(
                          labelText: 'Nomor Penerbangan (Opsional)',
                          hintText: 'Contoh: GA-190 / JT-380',
                          prefixIcon: Icon(Icons.flight),
                        ),
                      ),
                      const SizedBox(height: 12),
                    ],

                    // Passenger & Luggage row
                    Row(
                      children: [
                        Expanded(
                          child: DropdownButtonFormField<int>(
                            value: _passengerCount,
                            decoration: const InputDecoration(
                              labelText: 'Jumlah Penumpang',
                              prefixIcon: Icon(Icons.people_outline),
                            ),
                            items: [1, 2, 3, 4, 5, 6, 7].map((n) {
                              return DropdownMenuItem(value: n, child: Text('$n Orang'));
                            }).toList(),
                            onChanged: (v) => setState(() => _passengerCount = v ?? 1),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: DropdownButtonFormField<int>(
                            value: _luggageCount,
                            decoration: const InputDecoration(
                              labelText: 'Jumlah Koper',
                              prefixIcon: Icon(Icons.luggage_outlined),
                            ),
                            items: [0, 1, 2, 3, 4, 5].map((n) {
                              return DropdownMenuItem(value: n, child: Text('$n Koper'));
                            }).toList(),
                            onChanged: (v) => setState(() => _luggageCount = v ?? 0),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),

                    // Vehicle Preference
                    DropdownButtonFormField<String>(
                      value: _vehiclePreference,
                      decoration: const InputDecoration(
                        labelText: 'Preferensi Kendaraan',
                        prefixIcon: Icon(Icons.directions_car_outlined),
                      ),
                      items: const [
                        DropdownMenuItem(value: 'AVANZA', child: Text('Toyota Avanza / Xenia (Standar MPV)')),
                        DropdownMenuItem(value: 'INNOVA', child: Text('Toyota Innova Reborn (Premium Comfort)')),
                      ],
                      onChanged: (v) => setState(() => _vehiclePreference = v ?? 'AVANZA'),
                    ),
                    const SizedBox(height: 12),

                    // Additional Notes
                    TextFormField(
                      controller: _notesController,
                      maxLines: 2,
                      decoration: const InputDecoration(
                        labelText: 'Catatan Tambahan (Opsional)',
                        hintText: 'Contoh: Jemput di lobi timur, mohon sopir standby 15 menit awal',
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Estimated Fare Box
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF8FAFC),
                        border: Border.all(color: const Color(0xFFE2E8F0)),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('Estimasi Biaya:', style: TextStyle(fontSize: 12, color: CustomerAppTheme.textMuted)),
                              Text('Termasuk BBM & Sopir', style: TextStyle(fontSize: 10, color: Color(0xFF94A3B8))),
                            ],
                          ),
                          Text(
                            'Rp ${NumberFormat('#,###', 'id_ID').format(_calculatedEstimatedFare)}',
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                              color: CustomerAppTheme.primaryNavy,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],
                ),
              ),
            ),

            // Submit Button
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _submitting ? null : _submitRequest,
                child: _submitting
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                    )
                  : const Text('Kirim Permintaan Booking Sekarang'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

