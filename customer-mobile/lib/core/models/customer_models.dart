class CustomerProfile {
  final String id;
  final String fullName;
  final String phone;
  final String? email;
  final String status;
  final String? linkedCustomerId;

  CustomerProfile({
    required this.id,
    required this.fullName,
    required this.phone,
    this.email,
    required this.status,
    this.linkedCustomerId,
  });

  factory CustomerProfile.fromJson(Map<String, dynamic> json) {
    return CustomerProfile(
      id: json['id'] as String,
      fullName: json['fullName'] as String,
      phone: json['phone'] as String,
      email: json['email'] as String?,
      status: json['status'] as String? ?? 'ACTIVE',
      linkedCustomerId: json['linkedCustomerId'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'fullName': fullName,
    'phone': phone,
    'email': email,
    'status': status,
    'linkedCustomerId': linkedCustomerId,
  };
}

class CustomerPassenger {
  final String id;
  final String fullName;
  final String? phone;
  final String? notes;

  CustomerPassenger({
    required this.id,
    required this.fullName,
    this.phone,
    this.notes,
  });

  factory CustomerPassenger.fromJson(Map<String, dynamic> json) {
    return CustomerPassenger(
      id: json['id'] as String,
      fullName: json['fullName'] as String,
      phone: json['phone'] as String?,
      notes: json['notes'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'fullName': fullName,
    'phone': phone,
    'notes': notes,
  };
}

class BookingRequestItem {
  final String id;
  final String requestCode;
  final String tripType;
  final String? routeId;
  final String? routeName;
  final DateTime requestedPickupAt;
  final DateTime? returnPickupAt;
  final int? charterHours;
  final String pickupAddress;
  final String destinationAddress;
  final int passengerCount;
  final int luggageCount;
  final String? luggageNotes;
  final String? vehiclePreference;
  final String? flightNumber;
  final String? additionalNotes;
  final double? estimatedFare;
  final double? agreedFare;
  final String status; // PENDING, CONFIRMED, REJECTED, CANCELLED
  final String? rejectionReason;
  final String? resultingBookingId;
  final DateTime createdAt;

  BookingRequestItem({
    required this.id,
    required this.requestCode,
    required this.tripType,
    this.routeId,
    this.routeName,
    required this.requestedPickupAt,
    this.returnPickupAt,
    this.charterHours,
    required this.pickupAddress,
    required this.destinationAddress,
    required this.passengerCount,
    required this.luggageCount,
    this.luggageNotes,
    this.vehiclePreference,
    this.flightNumber,
    this.additionalNotes,
    this.estimatedFare,
    this.agreedFare,
    required this.status,
    this.rejectionReason,
    this.resultingBookingId,
    required this.createdAt,
  });

  factory BookingRequestItem.fromJson(Map<String, dynamic> json) {
    return BookingRequestItem(
      id: json['id'] as String,
      requestCode: json['requestCode'] as String,
      tripType: json['tripType'] as String,
      routeId: json['routeId'] as String?,
      routeName: json['routeName'] as String?,
      requestedPickupAt: DateTime.parse(json['requestedPickupAt'] as String),
      returnPickupAt: json['returnPickupAt'] != null
          ? DateTime.parse(json['returnPickupAt'] as String)
          : null,
      charterHours: json['charterHours'] as int?,
      pickupAddress: json['pickupAddress'] as String,
      destinationAddress: json['destinationAddress'] as String,
      passengerCount: json['passengerCount'] as int? ?? 1,
      luggageCount: json['luggageCount'] as int? ?? 0,
      luggageNotes: json['luggageNotes'] as String?,
      vehiclePreference: json['vehiclePreference'] as String?,
      flightNumber: json['flightNumber'] as String?,
      additionalNotes: json['additionalNotes'] as String?,
      estimatedFare: json['estimatedFare'] != null
          ? (json['estimatedFare'] as num).toDouble()
          : null,
      agreedFare: json['agreedFare'] != null
          ? (json['agreedFare'] as num).toDouble()
          : null,
      status: json['status'] as String? ?? 'PENDING',
      rejectionReason: json['rejectionReason'] as String?,
      resultingBookingId: json['resultingBookingId'] as String?,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'] as String)
          : DateTime.now(),
    );
  }
}

class CustomerActiveBooking {
  final String id;
  final String bookingCode;
  final String tripType;
  final DateTime requestedPickupAt;
  final String pickupAddress;
  final String destinationAddress;
  final int passengerCount;
  final double agreedFare;
  final String status;
  final String? driverName;
  final String? driverPhone;
  final String? vehiclePlate;
  final String? vehicleModel;
  final String? flightNumber;

  CustomerActiveBooking({
    required this.id,
    required this.bookingCode,
    required this.tripType,
    required this.requestedPickupAt,
    required this.pickupAddress,
    required this.destinationAddress,
    required this.passengerCount,
    required this.agreedFare,
    required this.status,
    this.driverName,
    this.driverPhone,
    this.vehiclePlate,
    this.vehicleModel,
    this.flightNumber,
  });

  factory CustomerActiveBooking.fromJson(Map<String, dynamic> json) {
    return CustomerActiveBooking(
      id: json['id'] as String,
      bookingCode: json['bookingCode'] as String? ?? '',
      tripType: json['tripType'] as String? ?? 'POINT_TO_POINT',
      requestedPickupAt: json['requestedPickupAt'] != null
          ? DateTime.parse(json['requestedPickupAt'] as String)
          : DateTime.now(),
      pickupAddress: json['pickupAddress'] as String? ?? '',
      destinationAddress: json['destinationAddress'] as String? ?? '',
      passengerCount: json['passengerCount'] as int? ?? 1,
      agreedFare: json['agreedFare'] != null
          ? (json['agreedFare'] as num).toDouble()
          : 0.0,
      status: json['status'] as String? ?? 'SCHEDULED',
      driverName: json['driverName'] as String?,
      driverPhone: json['driverPhone'] as String?,
      vehiclePlate: json['vehiclePlate'] as String?,
      vehicleModel: json['vehicleModel'] as String?,
      flightNumber: json['flightNumber'] as String?,
    );
  }
}

