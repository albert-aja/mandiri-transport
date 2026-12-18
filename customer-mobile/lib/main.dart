import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/api/api_client.dart';
import 'core/theme/app_theme.dart';
import 'features/auth/auth_screen.dart';
import 'features/home/home_screen.dart';
import 'features/bookings/my_bookings_screen.dart';
import 'features/notifications/notifications_screen.dart';
import 'features/profile/profile_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    const ProviderScope(
      child: MandiriCustomerApp(),
    ),
  );
}

class MandiriCustomerApp extends StatefulWidget {
  final CustomerApiClient? apiClient;

  const MandiriCustomerApp({super.key, this.apiClient});

  @override
  State<MandiriCustomerApp> createState() => _MandiriCustomerAppState();
}

class _MandiriCustomerAppState extends State<MandiriCustomerApp> {
  late final CustomerApiClient _apiClient;
  bool _isAuthenticated = false;
  bool _checkingAuth = true;

  @override
  void initState() {
    super.initState();
    _apiClient = widget.apiClient ?? CustomerApiClient();
    _checkInitialAuth();
  }

  Future<void> _checkInitialAuth() async {
    final token = await _apiClient.getToken();
    setState(() {
      _isAuthenticated = token != null && token.isNotEmpty;
      _checkingAuth = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Mandiri Transport Customer',
      debugShowCheckedModeBanner: false,
      theme: CustomerAppTheme.lightTheme,
      home: _checkingAuth
          ? const Scaffold(
              body: Center(child: CircularProgressIndicator()),
            )
          : _isAuthenticated
              ? MainCustomerNavigation(
                  apiClient: _apiClient,
                  onLogout: () => setState(() => _isAuthenticated = false),
                )
              : CustomerAuthScreen(
                  apiClient: _apiClient,
                  onAuthSuccess: () => setState(() => _isAuthenticated = true),
                ),
    );
  }
}

class MainCustomerNavigation extends StatefulWidget {
  final CustomerApiClient apiClient;
  final VoidCallback onLogout;

  const MainCustomerNavigation({
    super.key,
    required this.apiClient,
    required this.onLogout,
  });

  @override
  State<MainCustomerNavigation> createState() => _MainCustomerNavigationState();
}

class _MainCustomerNavigationState extends State<MainCustomerNavigation> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final screens = [
      CustomerHomeScreen(
        apiClient: widget.apiClient,
        onNavigateToBookings: () => setState(() => _currentIndex = 1),
      ),
      CustomerMyBookingsScreen(
        apiClient: widget.apiClient,
      ),
      CustomerNotificationsScreen(
        apiClient: widget.apiClient,
      ),
      CustomerProfileScreen(
        apiClient: widget.apiClient,
        onLogout: widget.onLogout,
      ),
    ];

    return Scaffold(
      body: screens[_currentIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
        backgroundColor: Colors.white,
        elevation: 2,
        indicatorColor: CustomerAppTheme.primaryNavy.withOpacity(0.12),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home, color: CustomerAppTheme.primaryNavy),
            label: 'Beranda',
          ),
          NavigationDestination(
            icon: Icon(Icons.calendar_month_outlined),
            selectedIcon: Icon(Icons.calendar_month, color: CustomerAppTheme.primaryNavy),
            label: 'Pesanan',
          ),
          NavigationDestination(
            icon: Icon(Icons.notifications_none_rounded),
            selectedIcon: Icon(Icons.notifications, color: CustomerAppTheme.primaryNavy),
            label: 'Notifikasi',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person, color: CustomerAppTheme.primaryNavy),
            label: 'Profil',
          ),
        ],
      ),
    );
  }
}

