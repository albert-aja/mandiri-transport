import 'package:flutter/material.dart';
import '../../core/api/api_client.dart';
import '../../core/models/customer_models.dart';
import '../../core/theme/app_theme.dart';

class CustomerProfileScreen extends StatefulWidget {
  final CustomerApiClient apiClient;
  final VoidCallback onLogout;

  const CustomerProfileScreen({
    super.key,
    required this.apiClient,
    required this.onLogout,
  });

  @override
  State<CustomerProfileScreen> createState() => _CustomerProfileScreenState();
}

class _CustomerProfileScreenState extends State<CustomerProfileScreen> {
  CustomerProfile? _profile;
  List<CustomerPassenger> _passengers = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    setState(() => _loading = true);
    try {
      final p = await widget.apiClient.getProfile();
      final pass = await widget.apiClient.getPassengers();
      if (mounted) {
        setState(() {
          _profile = p;
          _passengers = pass;
        });
      }
    } catch (_) {
      // offline
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _handleLogout() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Keluar dari Akun?'),
        content: const Text('Anda perlu masuk kembali untuk melihat riwayat pesanan Anda.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Batal')),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            child: const Text('Keluar'),
          ),
        ],
      ),
    );

    if (confirm == true) {
      await widget.apiClient.clearToken();
      widget.onLogout();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Profil Saya'),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // User Avatar & Name
                  Center(
                    child: Column(
                      children: [
                        CircleAvatar(
                          radius: 40,
                          backgroundColor: CustomerAppTheme.primaryNavy,
                          child: Text(
                            (_profile?.fullName.isNotEmpty == true)
                                ? _profile!.fullName[0].toUpperCase()
                                : 'P',
                            style: const TextStyle(fontSize: 32, color: Colors.white, fontWeight: FontWeight.bold),
                          ),
                        ),
                        const SizedBox(height: 12),
                        Text(
                          _profile?.fullName ?? 'Pelanggan Mandiri',
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          _profile?.phone ?? '',
                          style: const TextStyle(color: CustomerAppTheme.textMuted, fontSize: 13),
                        ),
                        if (_profile?.linkedCustomerId != null) ...[
                          const SizedBox(height: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: const Color(0xFFD1FAE5),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: const Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(Icons.verified, color: Color(0xFF059669), size: 14),
                                SizedBox(width: 4),
                                Text(
                                  'Pelanggan Tetap Terverifikasi',
                                  style: TextStyle(
                                    color: Color(0xFF065F46),
                                    fontWeight: FontWeight.bold,
                                    fontSize: 11,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Detail card
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Informasi Akun',
                            style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
                          ),
                          const Divider(),
                          _profileRow(Icons.phone_outlined, 'Nomor HP', _profile?.phone ?? '-'),
                          _profileRow(Icons.email_outlined, 'Email', _profile?.email ?? 'Belum diisi'),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Saved Passengers Card
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Daftar Penumpang Tersimpan',
                                style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
                              ),
                              Text('Keluarga / Rekan', style: TextStyle(fontSize: 11, color: CustomerAppTheme.textMuted)),
                            ],
                          ),
                          const Divider(),
                          if (_passengers.isEmpty)
                            const Padding(
                              padding: EdgeInsets.symmetric(vertical: 8),
                              child: Text(
                                'Belum ada penumpang tambahan tersimpan.',
                                style: TextStyle(fontSize: 12, color: CustomerAppTheme.textMuted),
                              ),
                            )
                          else
                            ..._passengers.map((p) => ListTile(
                                  dense: true,
                                  contentPadding: EdgeInsets.zero,
                                  leading: const Icon(Icons.person, color: CustomerAppTheme.primaryNavy),
                                  title: Text(p.fullName, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                                  subtitle: Text(p.phone ?? p.notes ?? '', style: const TextStyle(fontSize: 11)),
                                )),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Support & Mandiri Office Card
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Bantuan & Hubungi Kantor',
                            style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
                          ),
                          const Divider(),
                          ListTile(
                            dense: true,
                            contentPadding: EdgeInsets.zero,
                            leading: const Icon(Icons.support_agent, color: CustomerAppTheme.primaryNavy),
                            title: const Text('Customer Service Mandiri Transport', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                            subtitle: const Text('Senin - Minggu 24 Jam • Call/WA 0812-6000-0000', style: TextStyle(fontSize: 11)),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Logout Button
                  OutlinedButton(
                    onPressed: _handleLogout,
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.red,
                      side: const BorderSide(color: Colors.red),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.logout, size: 18),
                        SizedBox(width: 8),
                        Text('Keluar dari Akun', style: TextStyle(fontWeight: FontWeight.bold)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _profileRow(IconData icon, String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Icon(icon, size: 18, color: CustomerAppTheme.textMuted),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label, style: const TextStyle(fontSize: 11, color: CustomerAppTheme.textMuted)),
                Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: CustomerAppTheme.textDark)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
