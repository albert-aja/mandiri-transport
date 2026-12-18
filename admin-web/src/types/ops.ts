export interface BookingRequest {
  id: string;
  requestCode: string;
  customerId?: string;
  customerAccountId?: string;
  contactName: string;
  contactPhone: string;
  tripType: string;
  routeId?: string;
  routeName?: string;
  requestedPickupAt: string;
  returnPickupAt?: string;
  charterHours?: number;
  pickupAddress: string;
  destinationAddress: string;
  passengerCount: number;
  luggageCount: number;
  luggageNotes?: string;
  vehiclePreference?: string;
  flightNumber?: string;
  additionalNotes?: string;
  estimatedFare?: number;
  agreedFare?: number;
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED';
  rejectionReason?: string;
  resultingBookingId?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  customerId: string;
  contactName: string;
  contactPhone: string;
  bookingSource: string;
  tripType: string;
  routeId?: string;
  requestedPickupAt: string;
  pickupAddress: string;
  destinationAddress: string;
  passengerCount: number;
  agreedFare: number;
  status: string;
  createdAt: string;
}

export interface Trip {
  id: string;
  tripCode: string;
  bookingId: string;
  legNumber: number;
  tripType: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  vehicleId?: string;
  vehiclePlate?: string;
  vehicleModel?: string;
  scheduledPickupAt: string;
  reservedStartAt: string;
  reservedEndAt: string;
  pickupAddress: string;
  destinationAddress: string;
  agreedFareSnapshot: number;
  status: string;
  paymentStatus: string;
  cashCustodyStatus: string;
  driverCashHeldAmount: number;
  flightNumber?: string;
}

export interface Driver {
  id: string;
  driverCode: string;
  fullName: string;
  phone: string;
  availabilityStatus: 'AVAILABLE' | 'UNAVAILABLE' | 'ON_LEAVE' | 'TEMPORARILY_UNAVAILABLE';
  maxDailyHours: number;
  licenseExpiryDate?: string;
}

export interface Vehicle {
  id: string;
  registrationNumber: string;
  nameModel: string;
  vehicleType: string;
  passengerCapacity: number;
  status: 'ACTIVE' | 'IN_MAINTENANCE' | 'INACTIVE';
  currentOdometerKm: number;
  fuelType: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  whatsappPhone?: string;
  companyName?: string;
  preferredVehicleType?: string;
  isActive: boolean;
}

export interface CashCustodySummary {
  totalHeldByDrivers: number;
  driverCountWithCash: number;
  driversWithCash: {
    driverId: string;
    driverName: string;
    heldAmount: number;
    unsettledTripsCount: number;
  }[];
}

