import axios from 'axios';
import { Booking, BookingRequest, CashCustodySummary, Customer, Driver, Trip, Vehicle } from '../types/ops';

const API_BASE = '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('mt_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const opsApi = {
  // Auth
  devLogin: async (username = 'hendra') => {
    const res = await apiClient.post('/auth/dev-login', { username });
    if (res.data?.data?.token) {
      localStorage.setItem('mt_admin_token', res.data.data.token);
    }
    return res.data?.data;
  },

  // Booking Requests (Inbox)
  listBookingRequests: async (status?: string): Promise<BookingRequest[]> => {
    const res = await apiClient.get('/booking-requests', { params: { status } });
    return res.data?.data || [];
  },

  confirmBookingRequest: async (
    id: string,
    data: { agreedFare?: number; driverId?: string; vehicleId?: string; overrideReason?: string; specialInstructions?: string }
  ) => {
    const res = await apiClient.post(`/booking-requests/${id}/confirm`, data);
    return res.data?.data;
  },

  rejectBookingRequest: async (id: string, rejectionReason: string) => {
    const res = await apiClient.post(`/booking-requests/${id}/reject`, { rejectionReason });
    return res.data?.data;
  },

  // Bookings & Quick Booking
  listBookings: async (status?: string): Promise<Booking[]> => {
    const res = await apiClient.get('/bookings', { params: { status } });
    return res.data?.data?.map((item: any) => item.booking || item) || [];
  },

  createQuickBooking: async (data: any) => {
    const res = await apiClient.post('/bookings/quick', data);
    return res.data?.data;
  },

  // Trips & Dispatch
  listTrips: async (status?: string): Promise<Trip[]> => {
    const res = await apiClient.get('/trips', { params: { status } });
    return res.data?.data || [];
  },

  assignTrip: async (tripId: string, data: { driverId: string; vehicleId: string; overrideReason?: string }) => {
    const res = await apiClient.post(`/trips/${tripId}/assign`, {
      ...data,
      forceOverrideConfirmed: false,
    });
    return res.data?.data;
  },

  simulateDispatch: async (data: any) => {
    const res = await apiClient.post('/dispatch/simulate', data);
    return res.data?.data;
  },

  // Fleet & Drivers
  listDrivers: async (): Promise<Driver[]> => {
    const res = await apiClient.get('/drivers');
    return res.data?.data || [];
  },

  listVehicles: async (): Promise<Vehicle[]> => {
    const res = await apiClient.get('/vehicles');
    return res.data?.data || [];
  },

  // Customers
  listCustomers: async (q?: string): Promise<Customer[]> => {
    const res = await apiClient.get('/customers', { params: { q } });
    return res.data?.data || [];
  },

  // Money Management (Strictly Non-Banking)
  getCashCustodySummary: async (): Promise<CashCustodySummary> => {
    const res = await apiClient.get('/cash-custody/summary');
    return res.data?.data || { totalHeldByDrivers: 0, driverCountWithCash: 0, driversWithCash: [] };
  },

  confirmCashHandover: async (handoverId: string, notes?: string) => {
    const res = await apiClient.post(`/cash-handovers/${handoverId}/confirm`, {
      receivedAmount: 0,
      notes,
    });
    return res.data?.data;
  },

  listCostFormulas: async () => {
    const res = await apiClient.get('/cost-formulas');
    return res.data?.data || [];
  },
};

