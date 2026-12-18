package com.mandiritransport.ops.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public final class BookingRequestDtos {

    private BookingRequestDtos() {}

    public record CreateBookingRequest(
            @NotBlank(message = "Tipe perjalanan wajib diisi")
            String tripType,
            String routeId,
            @NotNull(message = "Waktu jemput wajib diisi")
            OffsetDateTime requestedPickupAt,
            OffsetDateTime returnPickupAt,
            Integer charterHours,
            @NotBlank(message = "Alamat jemput wajib diisi")
            String pickupAddress,
            BigDecimal pickupLat,
            BigDecimal pickupLng,
            @NotBlank(message = "Alamat tujuan wajib diisi")
            String destinationAddress,
            BigDecimal destinationLat,
            BigDecimal destinationLng,
            Integer passengerCount,
            Integer luggageCount,
            String luggageNotes,
            String vehiclePreference,
            String flightNumber,
            OffsetDateTime flightScheduledAt,
            String additionalNotes
    ) {}

    public record BookingRequestDetailDto(
            String id,
            String requestCode,
            String customerId,
            String customerAccountId,
            String contactName,
            String contactPhone,
            String tripType,
            String routeId,
            String routeName,
            OffsetDateTime requestedPickupAt,
            OffsetDateTime returnPickupAt,
            Integer charterHours,
            String pickupAddress,
            BigDecimal pickupLat,
            BigDecimal pickupLng,
            String destinationAddress,
            BigDecimal destinationLat,
            BigDecimal destinationLng,
            Integer passengerCount,
            Integer luggageCount,
            String luggageNotes,
            String vehiclePreference,
            String flightNumber,
            OffsetDateTime flightScheduledAt,
            String additionalNotes,
            BigDecimal estimatedFare,
            BigDecimal agreedFare,
            String status,
            String reviewedBy,
            OffsetDateTime reviewedAt,
            String rejectionReason,
            String resultingBookingId,
            OffsetDateTime createdAt
    ) {}

    public record ConfirmBookingRequestInput(
            BigDecimal agreedFare,
            String overrideReason,
            String driverId,
            String vehicleId,
            String specialInstructions
    ) {}

    public record RejectBookingRequestInput(
            @NotBlank(message = "Alasan penolakan wajib diisi")
            String rejectionReason
    ) {}

    public record ConfirmBookingResultDto(
            String bookingRequestId,
            String requestCode,
            String bookingId,
            String bookingCode,
            String tripId,
            String tripCode,
            BigDecimal agreedFare,
            String status
    ) {}

    public record CustomerAssignedDriverDto(
            String driverName,
            String driverPhone,
            String vehiclePlate,
            String vehicleModel
    ) {}

    public record CustomerBookingSummaryDto(
            String bookingId,
            String bookingCode,
            String tripId,
            String tripCode,
            String tripType,
            OffsetDateTime scheduledPickupAt,
            String pickupAddress,
            String destinationAddress,
            Integer passengerCount,
            BigDecimal agreedFare,
            String tripStatus,
            String paymentStatus,
            String flightNumber,
            CustomerAssignedDriverDto assignedDriver,
            OffsetDateTime createdAt
    ) {}
}

