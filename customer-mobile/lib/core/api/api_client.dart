import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/customer_models.dart';

class CustomerApiClient {
  static const String _defaultBaseUrl = 'http://10.0.2.2:8080/api/v1';
  final String baseUrl;
  final http.Client _client;

  CustomerApiClient({String? baseUrl, http.Client? client})
      : baseUrl = baseUrl ?? _defaultBaseUrl,
        _client = client ?? http.Client();

  static const String _tokenKey = 'mt_customer_token';

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_tokenKey);
  }

  Future<void> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
  }

  Future<void> clearToken() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
  }

  Future<Map<String, String>> _headers() async {
    final token = await getToken();
    final headers = {'Content-Type': 'application/json'};
    if (token != null) {
      headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  // --- Auth ---
  Future<Map<String, dynamic>> register({
    required String fullName,
    required String phone,
    String? email,
    required String password,
  }) async {
    final url = Uri.parse('$baseUrl/customer/auth/register');
    final resp = await _client.post(
      url,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'fullName': fullName,
        'phone': phone,
        'email': email,
        'password': password,
      }),
    );
    final data = jsonDecode(resp.body);
    if (resp.statusCode >= 400) {
      throw Exception(data['message'] ?? 'Gagal mendaftar akun');
    }
    final token = data['data']?['token'];
    if (token != null) {
      await saveToken(token as String);
    }
    return data['data'] as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> login({
    required String phone,
    required String password,
  }) async {
    final url = Uri.parse('$baseUrl/customer/auth/login');
    final resp = await _client.post(
      url,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'phone': phone,
        'password': password,
      }),
    );
    final data = jsonDecode(resp.body);
    if (resp.statusCode >= 400) {
      throw Exception(data['message'] ?? 'Nomor HP atau kata sandi salah');
    }
    final token = data['data']?['token'];
    if (token != null) {
      await saveToken(token as String);
    }
    return data['data'] as Map<String, dynamic>;
  }

  Future<CustomerProfile> getProfile() async {
    final url = Uri.parse('$baseUrl/customer/auth/profile');
    final resp = await _client.get(url, headers: await _headers());
    final data = jsonDecode(resp.body);
    if (resp.statusCode >= 400) {
      throw Exception(data['message'] ?? 'Gagal memuat profil');
    }
    return CustomerProfile.fromJson(data['data']);
  }

  Future<List<CustomerPassenger>> getPassengers() async {
    final url = Uri.parse('$baseUrl/customer/auth/passengers');
    final resp = await _client.get(url, headers: await _headers());
    final data = jsonDecode(resp.body);
    if (resp.statusCode >= 400) {
      throw Exception(data['message'] ?? 'Gagal memuat daftar penumpang tersimpan');
    }
    final list = data['data'] as List<dynamic>? ?? [];
    return list.map((e) => CustomerPassenger.fromJson(e as Map<String, dynamic>)).toList();
  }

  // --- Booking Requests ---
  Future<BookingRequestItem> submitBookingRequest({
    required String tripType,
    String? routeId,
    required DateTime requestedPickupAt,
    DateTime? returnPickupAt,
    int? charterHours,
    required String pickupAddress,
    required String destinationAddress,
    required int passengerCount,
    required int luggageCount,
    String? luggageNotes,
    String? vehiclePreference,
    String? flightNumber,
    String? additionalNotes,
    double? estimatedFare,
  }) async {
    final url = Uri.parse('$baseUrl/customer/booking-requests');
    final resp = await _client.post(
      url,
      headers: await _headers(),
      body: jsonEncode({
        'tripType': tripType,
        'routeId': routeId,
        'requestedPickupAt': requestedPickupAt.toIso8601String(),
        'returnPickupAt': returnPickupAt?.toIso8601String(),
        'charterHours': charterHours,
        'pickupAddress': pickupAddress,
        'destinationAddress': destinationAddress,
        'passengerCount': passengerCount,
        'luggageCount': luggageCount,
        'luggageNotes': luggageNotes,
        'vehiclePreference': vehiclePreference,
        'flightNumber': flightNumber,
        'additionalNotes': additionalNotes,
        'estimatedFare': estimatedFare,
      }),
    );
    final data = jsonDecode(resp.body);
    if (resp.statusCode >= 400) {
      throw Exception(data['message'] ?? 'Gagal mengajukan permintaan booking');
    }
    return BookingRequestItem.fromJson(data['data']);
  }

  Future<List<BookingRequestItem>> listMyBookingRequests() async {
    final url = Uri.parse('$baseUrl/customer/booking-requests');
    final resp = await _client.get(url, headers: await _headers());
    final data = jsonDecode(resp.body);
    if (resp.statusCode >= 400) {
      throw Exception(data['message'] ?? 'Gagal memuat permintaan booking');
    }
    final list = data['data'] as List<dynamic>? ?? [];
    return list.map((e) => BookingRequestItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<List<CustomerActiveBooking>> listMyBookings() async {
    final url = Uri.parse('$baseUrl/customer/bookings');
    final resp = await _client.get(url, headers: await _headers());
    final data = jsonDecode(resp.body);
    if (resp.statusCode >= 400) {
      throw Exception(data['message'] ?? 'Gagal memuat daftar pesanan aktif');
    }
    final list = data['data'] as List<dynamic>? ?? [];
    return list.map((e) => CustomerActiveBooking.fromJson(e as Map<String, dynamic>)).toList();
  }

  // --- Notifications ---
  Future<List<Map<String, dynamic>>> listNotifications() async {
    final url = Uri.parse('$baseUrl/notifications');
    final resp = await _client.get(url, headers: await _headers());
    final data = jsonDecode(resp.body);
    if (resp.statusCode >= 400) {
      return [];
    }
    final list = data['data'] as List<dynamic>? ?? [];
    return list.cast<Map<String, dynamic>>();
  }
}

