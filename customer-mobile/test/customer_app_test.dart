import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:customer_mobile/main.dart';
import 'package:customer_mobile/core/models/customer_models.dart';
import 'package:customer_mobile/core/api/api_client.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  group('Customer Models Unit Tests', () {
    test('CustomerProfile JSON serialization & deserialization', () {
      final json = {
        'id': 'cust-acc-001',
        'fullName': 'Ratna Sari',
        'phone': '081260009988',
        'email': 'ratna@example.com',
        'status': 'ACTIVE',
        'linkedCustomerId': 'cust-biz-001',
      };

      final profile = CustomerProfile.fromJson(json);
      expect(profile.id, 'cust-acc-001');
      expect(profile.fullName, 'Ratna Sari');
      expect(profile.phone, '081260009988');
      expect(profile.linkedCustomerId, 'cust-biz-001');

      final serialized = profile.toJson();
      expect(serialized['id'], 'cust-acc-001');
      expect(serialized['fullName'], 'Ratna Sari');
    });

    test('BookingRequestItem JSON serialization & parsing', () {
      final json = {
        'id': 'req-123',
        'requestCode': 'REQ-202611-001',
        'tripType': 'AIRPORT_TRANSFER',
        'requestedPickupAt': '2026-11-13T08:00:00Z',
        'pickupAddress': 'Hotel Grand Aston Medan',
        'destinationAddress': 'Bandara Kualanamu KNO',
        'passengerCount': 2,
        'luggageCount': 2,
        'flightNumber': 'GA-190',
        'estimatedFare': 200000.0,
        'status': 'PENDING',
        'createdAt': '2026-11-12T10:00:00Z',
      };

      final req = BookingRequestItem.fromJson(json);
      expect(req.id, 'req-123');
      expect(req.requestCode, 'REQ-202611-001');
      expect(req.tripType, 'AIRPORT_TRANSFER');
      expect(req.pickupAddress, 'Hotel Grand Aston Medan');
      expect(req.passengerCount, 2);
      expect(req.flightNumber, 'GA-190');
      expect(req.estimatedFare, 200000.0);
      expect(req.status, 'PENDING');
    });

    test('CustomerActiveBooking JSON parsing with driver details', () {
      final json = {
        'id': 'trip-001',
        'bookingCode': 'BK-202611-001',
        'tripType': 'AIRPORT_TRANSFER',
        'requestedPickupAt': '2026-11-13T08:00:00Z',
        'pickupAddress': 'Hotel Grand Aston Medan',
        'destinationAddress': 'Bandara Kualanamu KNO',
        'passengerCount': 2,
        'agreedFare': 200000.0,
        'status': 'SCHEDULED',
        'driverName': 'Budi Santoso',
        'driverPhone': '0812-xxxx-1111',
        'vehiclePlate': 'BK 1234 MT',
        'vehicleModel': 'Avanza',
      };

      final booking = CustomerActiveBooking.fromJson(json);
      expect(booking.bookingCode, 'BK-202611-001');
      expect(booking.driverName, 'Budi Santoso');
      expect(booking.driverPhone, '0812-xxxx-1111');
      expect(booking.vehiclePlate, 'BK 1234 MT');
      expect(booking.agreedFare, 200000.0);
    });
  });

  group('Customer Mobile Widget Tests', () {
    testWidgets('Renders Auth Screen with Login / Register tabs when unauthenticated', (tester) async {
      final apiClient = CustomerApiClient();

      await tester.pumpWidget(
        MandiriCustomerApp(apiClient: apiClient),
      );
      await tester.pumpAndSettle();

      // Brand & title
      expect(find.text('Mandiri Transport'), findsOneWidget);
      expect(find.text('Layanan Transportasi & Antar-Jemput Bandara KNO'), findsOneWidget);

      // Mode toggles
      expect(find.text('Masuk'), findsOneWidget);
      expect(find.text('Daftar Akun'), findsOneWidget);

      // Form fields
      expect(find.byType(TextFormField), findsNWidgets(2)); // Phone & Password
      expect(find.text('Masuk ke Aplikasi'), findsOneWidget);

      // Switch to Register Mode
      await tester.tap(find.text('Daftar Akun'));
      await tester.pumpAndSettle();

      expect(find.byType(TextFormField), findsNWidgets(4)); // Name, Phone, Email, Password
      expect(find.text('Buat Akun Pelanggan'), findsOneWidget);
    });

    testWidgets('Renders MainCustomerNavigation with 4 navigation destinations', (tester) async {
      final apiClient = CustomerApiClient();

      await tester.pumpWidget(
        MaterialApp(
          home: MainCustomerNavigation(
            apiClient: apiClient,
            onLogout: () {},
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Check BottomNavigationBar destinations
      expect(find.text('Beranda'), findsOneWidget);
      expect(find.text('Pesanan'), findsOneWidget);
      expect(find.text('Notifikasi'), findsOneWidget);
      expect(find.text('Profil'), findsOneWidget);

      // Verify Home Screen Content
      expect(find.text('Pilih Layanan Perjalanan'), findsOneWidget);
      expect(find.text('Antar-Jemput Bandara Kualanamu (KNO)'), findsOneWidget);
      expect(find.text('Perjalanan Medan & Antarkota'), findsOneWidget);
      expect(find.text('Charter Harian (Rental + Driver)'), findsOneWidget);
    });
  });
}

