import 'package:flutter/material.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_theme.dart';

class CustomerNotificationsScreen extends StatefulWidget {
  final CustomerApiClient apiClient;

  const CustomerNotificationsScreen({
    super.key,
    required this.apiClient,
  });

  @override
  State<CustomerNotificationsScreen> createState() => _CustomerNotificationsScreenState();
}

class _CustomerNotificationsScreenState extends State<CustomerNotificationsScreen> {
  List<Map<String, dynamic>> _notifications = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  Future<void> _loadNotifications() async {
    setState(() => _loading = true);
    try {
      final list = await widget.apiClient.listNotifications();
      if (mounted) setState(() => _notifications = list);
    } catch (_) {
      // offline
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifikasi & Pemberitahuan'),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _notifications.isEmpty
              ? const Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.notifications_none_rounded, size: 56, color: Color(0xFFCBD5E1)),
                      SizedBox(height: 16),
                      Text(
                        'Belum Ada Notifikasi',
                        style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: CustomerAppTheme.textDark),
                      ),
                      SizedBox(height: 4),
                      Text(
                        'Update status pesanan dan penjemputan akan muncul di sini.',
                        style: TextStyle(fontSize: 13, color: CustomerAppTheme.textMuted),
                      ),
                    ],
                  ),
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: _notifications.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 10),
                  itemBuilder: (ctx, i) {
                    final item = _notifications[i];
                    return Card(
                      child: ListTile(
                        leading: CircleAvatar(
                          backgroundColor: CustomerAppTheme.primaryNavy.withOpacity(0.1),
                          child: const Icon(Icons.notifications_active, color: CustomerAppTheme.primaryNavy, size: 20),
                        ),
                        title: Text(
                          item['title'] ?? 'Pemberitahuan Mandiri Transport',
                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                        ),
                        subtitle: Text(
                          item['body'] ?? item['message'] ?? '',
                          style: const TextStyle(fontSize: 12),
                        ),
                      ),
                    );
                  },
                ),
    );
  }
}

