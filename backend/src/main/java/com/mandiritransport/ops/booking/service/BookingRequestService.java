package com.mandiritransport.ops.booking.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.mandiritransport.ops.booking.dto.BookingDtos.BookingDetailDto;
import com.mandiritransport.ops.booking.dto.BookingDtos.QuickBookingRequest;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.BookingRequestDetailDto;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.ConfirmBookingRequestInput;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.ConfirmBookingResultDto;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.CreateBookingRequest;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.CustomerAssignedDriverDto;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.CustomerBookingSummaryDto;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.RejectBookingRequestInput;
import com.mandiritransport.ops.booking.entity.Booking;
import com.mandiritransport.ops.booking.entity.BookingRequest;
import com.mandiritransport.ops.booking.mapper.BookingMapper;
import com.mandiritransport.ops.booking.mapper.BookingRequestMapper;
import com.mandiritransport.ops.booking.service.FlightInfoAdapter.FlightInfo;
import com.mandiritransport.ops.common.audit.AuditService;
import com.mandiritransport.ops.common.exception.BusinessException;
import com.mandiritransport.ops.common.util.IdGenerator;
import com.mandiritransport.ops.customer.entity.Customer;
import com.mandiritransport.ops.customer.entity.CustomerAccount;
import com.mandiritransport.ops.customer.mapper.CustomerAccountMapper;
import com.mandiritransport.ops.customer.mapper.CustomerMapper;
import com.mandiritransport.ops.dispatch.dto.DispatchDtos.AssignTripRequest;
import com.mandiritransport.ops.dispatch.service.DispatchService;
import com.mandiritransport.ops.driver.entity.Driver;
import com.mandiritransport.ops.driver.mapper.DriverMapper;
import com.mandiritransport.ops.notification.service.NotificationService;
import com.mandiritransport.ops.pricing.dto.PricingDtos.PricingResolveRequest;
import com.mandiritransport.ops.pricing.dto.PricingDtos.PricingResolveResponse;
import com.mandiritransport.ops.pricing.service.PricingEngineService;
import com.mandiritransport.ops.trip.entity.Trip;
import com.mandiritransport.ops.trip.mapper.TripMapper;
import com.mandiritransport.ops.vehicle.entity.Route;
import com.mandiritransport.ops.vehicle.entity.Vehicle;
import com.mandiritransport.ops.vehicle.mapper.RouteMapper;
import com.mandiritransport.ops.vehicle.mapper.VehicleMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class BookingRequestService {

    private final BookingRequestMapper bookingRequestMapper;
    private final BookingMapper bookingMapper;
    private final BookingService bookingService;
    private final CustomerAccountMapper customerAccountMapper;
    private final CustomerMapper customerMapper;
    private final RouteMapper routeMapper;
    private final TripMapper tripMapper;
    private final DriverMapper driverMapper;
    private final VehicleMapper vehicleMapper;
    private final DispatchService dispatchService;
    private final PricingEngineService pricingEngineService;
    private final FlightInfoAdapter flightInfoAdapter;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public BookingRequestService(BookingRequestMapper bookingRequestMapper,
                                 BookingMapper bookingMapper,
                                 BookingService bookingService,
                                 CustomerAccountMapper customerAccountMapper,
                                 CustomerMapper customerMapper,
                                 RouteMapper routeMapper,
                                 TripMapper tripMapper,
                                 DriverMapper driverMapper,
                                 VehicleMapper vehicleMapper,
                                 DispatchService dispatchService,
                                 PricingEngineService pricingEngineService,
                                 FlightInfoAdapter flightInfoAdapter,
                                 NotificationService notificationService,
                                 AuditService auditService) {
        this.bookingRequestMapper = bookingRequestMapper;
        this.bookingMapper = bookingMapper;
        this.bookingService = bookingService;
        this.customerAccountMapper = customerAccountMapper;
        this.customerMapper = customerMapper;
        this.routeMapper = routeMapper;
        this.tripMapper = tripMapper;
        this.driverMapper = driverMapper;
        this.vehicleMapper = vehicleMapper;
        this.dispatchService = dispatchService;
        this.pricingEngineService = pricingEngineService;
        this.flightInfoAdapter = flightInfoAdapter;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }

    // =========================================================================
    // Customer Application Actions
    // =========================================================================

    @Transactional
    public BookingRequestDetailDto createRequest(CustomerAccount account, CreateBookingRequest req) {
        OffsetDateTime now = OffsetDateTime.now();
        Route route = (req.routeId() != null && !req.routeId().isBlank())
                ? routeMapper.selectById(req.routeId()) : null;

        FlightInfo flightInfo = flightInfoAdapter.resolveFlight(req.flightNumber(), req.flightScheduledAt());
        String tripType = req.tripType().trim().toUpperCase();
        String vehiclePref = (req.vehiclePreference() != null && !req.vehiclePreference().isBlank())
                ? req.vehiclePreference().trim().toUpperCase() : "MPV";

        LocalDate serviceDate = req.requestedPickupAt().atZoneSameInstant(IdGenerator.WIB).toLocalDate();
        PricingResolveResponse pricing = pricingEngineService.resolvePrice(new PricingResolveRequest(
                account.getCustomerId(),
                route != null ? route.getId() : null,
                vehiclePref,
                tripType,
                route != null ? route.getTypicalDistanceKm() : null,
                req.charterHours(),
                serviceDate,
                null
        ));

        BigDecimal estimatedFare = pricing.suggestedFare();

        BookingRequest entity = new BookingRequest();
        entity.setId(IdGenerator.newId());
        entity.setRequestCode(IdGenerator.requestCode(req.requestedPickupAt()));
        entity.setCustomerId(account.getCustomerId());
        entity.setCustomerAccountId(account.getId());
        entity.setContactName(account.getFullName());
        entity.setContactPhone(account.getPhone());
        entity.setTripType(tripType);
        entity.setRouteId(route != null ? route.getId() : null);
        entity.setRequestedPickupAt(req.requestedPickupAt());
        entity.setReturnPickupAt(req.returnPickupAt());
        entity.setCharterHours(req.charterHours());
        entity.setPickupAddress(req.pickupAddress().trim());
        entity.setPickupLat(req.pickupLat());
        entity.setPickupLng(req.pickupLng());
        entity.setDestinationAddress(req.destinationAddress().trim());
        entity.setDestinationLat(req.destinationLat());
        entity.setDestinationLng(req.destinationLng());
        entity.setPassengerCount(req.passengerCount() != null ? req.passengerCount() : 1);
        entity.setLuggageCount(req.luggageCount() != null ? req.luggageCount() : 0);
        entity.setLuggageNotes(req.luggageNotes());
        entity.setVehiclePreference(vehiclePref);
        entity.setFlightNumber(flightInfo.normalizedFlightNumber());
        entity.setFlightScheduledAt(flightInfo.scheduledAt());
        entity.setAdditionalNotes(req.additionalNotes());
        entity.setEstimatedFare(estimatedFare);
        entity.setStatus("PENDING");
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        entity.setVersion(0L);

        bookingRequestMapper.insert(entity);

        auditService.log("BOOKING_REQUEST", entity.getId(), "SUBMIT",
                "Customer submitted request " + entity.getRequestCode(), null, entity);

        // Notify Owner of new incoming request
        notificationService.notifyOwnerImmediate(
                "BOOKING_REQUEST_SUBMITTED",
                "BOOKING_REQUEST",
                entity.getId(),
                "Pesanan Baru Masuk: " + entity.getRequestCode(),
                "Permintaan " + tripType + " dari " + entity.getContactName() + " untuk " + req.pickupAddress() + " -> " + req.destinationAddress()
        );

        return toDetailDto(entity, route != null ? route.getName() : null);
    }

    public List<BookingRequestDetailDto> listCustomerRequests(String customerAccountId, String status) {
        LambdaQueryWrapper<BookingRequest> query = new LambdaQueryWrapper<BookingRequest>()
                .eq(BookingRequest::getCustomerAccountId, customerAccountId);
        if (status != null && !status.isBlank()) {
            query.eq(BookingRequest::getStatus, status.trim().toUpperCase());
        }
        query.orderByDesc(BookingRequest::getCreatedAt);

        Map<String, String> routeNames = listRouteNames();
        return bookingRequestMapper.selectList(query).stream()
                .map(r -> toDetailDto(r, routeNames.get(r.getRouteId())))
                .toList();
    }

    public BookingRequestDetailDto getCustomerRequest(String customerAccountId, String requestId) {
        BookingRequest r = bookingRequestMapper.selectById(requestId);
        if (r == null || !customerAccountId.equals(r.getCustomerAccountId())) {
            throw BusinessException.notFound("Permintaan pesanan tidak ditemukan.");
        }
        Route route = r.getRouteId() != null ? routeMapper.selectById(r.getRouteId()) : null;
        return toDetailDto(r, route != null ? route.getName() : null);
    }

    @Transactional
    public BookingRequestDetailDto cancelCustomerRequest(String customerAccountId, String requestId) {
        BookingRequest r = bookingRequestMapper.selectById(requestId);
        if (r == null || !customerAccountId.equals(r.getCustomerAccountId())) {
            throw BusinessException.notFound("Permintaan pesanan tidak ditemukan.");
        }
        if (!"PENDING".equalsIgnoreCase(r.getStatus())) {
            throw BusinessException.badRequest("CANNOT_CANCEL", "Hanya permintaan dengan status PENDING yang dapat dibatalkan.");
        }
        r.setStatus("CANCELLED");
        r.setUpdatedAt(OffsetDateTime.now());
        bookingRequestMapper.updateById(r);

        auditService.log("BOOKING_REQUEST", r.getId(), "CANCEL",
                "Customer cancelled request " + r.getRequestCode(), null, r);
        return toDetailDto(r, null);
    }

    public List<CustomerBookingSummaryDto> listCustomerBookings(String customerAccountId, String status) {
        CustomerAccount account = customerAccountMapper.selectById(customerAccountId);
        if (account == null) {
            throw BusinessException.notFound("Akun pelanggan tidak ditemukan.");
        }

        LambdaQueryWrapper<Booking> query = new LambdaQueryWrapper<Booking>()
                .and(w -> w.eq(Booking::getCustomerAccountId, customerAccountId)
                        .or(account.getCustomerId() != null, sub -> sub.eq(Booking::getCustomerId, account.getCustomerId())));

        if (status != null && !status.isBlank()) {
            query.eq(Booking::getStatus, status.trim().toUpperCase());
        }
        query.orderByDesc(Booking::getRequestedPickupAt);

        List<Booking> bookings = bookingMapper.selectList(query);
        if (bookings.isEmpty()) {
            return List.of();
        }

        List<String> bookingIds = bookings.stream().map(Booking::getId).toList();
        List<Trip> trips = tripMapper.selectList(new LambdaQueryWrapper<Trip>()
                .in(Trip::getBookingId, bookingIds)
                .orderByAsc(Trip::getLegNumber));
        Map<String, Trip> firstTripByBookingId = trips.stream()
                .collect(Collectors.toMap(Trip::getBookingId, t -> t, (a, b) -> a));

        Map<String, Driver> driversById = driverMapper.selectList(null).stream()
                .collect(Collectors.toMap(Driver::getId, d -> d, (a, b) -> a));
        Map<String, Vehicle> vehiclesById = vehicleMapper.selectList(null).stream()
                .collect(Collectors.toMap(Vehicle::getId, v -> v, (a, b) -> a));

        List<CustomerBookingSummaryDto> summaries = new ArrayList<>();
        for (Booking b : bookings) {
            Trip t = firstTripByBookingId.get(b.getId());
            CustomerAssignedDriverDto assigned = null;
            if (t != null && t.getDriverId() != null) {
                Driver d = driversById.get(t.getDriverId());
                Vehicle v = t.getVehicleId() != null ? vehiclesById.get(t.getVehicleId()) : null;
                if (d != null) {
                    assigned = new CustomerAssignedDriverDto(
                            d.getFullName(),
                            d.getPhone(),
                            v != null ? v.getRegistrationNumber() : null,
                            v != null ? v.getNameModel() : null
                    );
                }
            }
            summaries.add(new CustomerBookingSummaryDto(
                    b.getId(),
                    b.getBookingCode(),
                    t != null ? t.getId() : null,
                    t != null ? t.getTripCode() : null,
                    b.getTripType(),
                    b.getRequestedPickupAt(),
                    b.getPickupAddress(),
                    b.getDestinationAddress(),
                    b.getPassengerCount(),
                    b.getAgreedFare(),
                    t != null ? t.getStatus() : b.getStatus(),
                    t != null ? t.getPaymentStatus() : "UNPAID",
                    b.getFlightNumber(),
                    assigned,
                    b.getCreatedAt()
            ));
        }
        return summaries;
    }

    public CustomerBookingSummaryDto getCustomerBooking(String customerAccountId, String bookingId) {
        List<CustomerBookingSummaryDto> list = listCustomerBookings(customerAccountId, null);
        return list.stream()
                .filter(b -> b.bookingId().equals(bookingId))
                .findFirst()
                .orElseThrow(() -> BusinessException.notFound("Pesanan tidak ditemukan."));
    }

    // =========================================================================
    // Owner / Management Web Inbox Actions
    // =========================================================================

    public List<BookingRequestDetailDto> listInboundRequests(String status, String q) {
        LambdaQueryWrapper<BookingRequest> query = new LambdaQueryWrapper<BookingRequest>();
        if (status != null && !status.isBlank()) {
            query.eq(BookingRequest::getStatus, status.trim().toUpperCase());
        }
        if (q != null && !q.isBlank()) {
            String search = q.trim();
            query.and(w -> w.like(BookingRequest::getRequestCode, search)
                    .or().like(BookingRequest::getContactName, search)
                    .or().like(BookingRequest::getContactPhone, search)
                    .or().like(BookingRequest::getPickupAddress, search)
                    .or().like(BookingRequest::getDestinationAddress, search));
        }
        query.orderByDesc(BookingRequest::getRequestedPickupAt);

        Map<String, String> routeNames = listRouteNames();
        return bookingRequestMapper.selectList(query).stream()
                .map(r -> toDetailDto(r, routeNames.get(r.getRouteId())))
                .toList();
    }

    public BookingRequestDetailDto getInboundRequest(String id) {
        BookingRequest r = bookingRequestMapper.selectById(id);
        if (r == null) {
            throw BusinessException.notFound("Permintaan booking tidak ditemukan: " + id);
        }
        Route route = r.getRouteId() != null ? routeMapper.selectById(r.getRouteId()) : null;
        return toDetailDto(r, route != null ? route.getName() : null);
    }

    @Transactional
    public ConfirmBookingResultDto confirmRequest(String id, ConfirmBookingRequestInput input, String ownerUserId) {
        BookingRequest req = bookingRequestMapper.selectById(id);
        if (req == null) {
            throw BusinessException.notFound("Permintaan pesanan tidak ditemukan: " + id);
        }
        if (!"PENDING".equalsIgnoreCase(req.getStatus())) {
            throw BusinessException.badRequest("ALREADY_REVIEWED",
                    "Permintaan ini sudah direview sebelumnya dengan status: " + req.getStatus());
        }

        // 1. Resolve or establish business Customer profile
        Customer customer = resolveOrCreateCustomer(req, ownerUserId);

        // 2. Determine final agreed fare
        BigDecimal agreedFare = input != null && input.agreedFare() != null
                ? input.agreedFare()
                : (req.getEstimatedFare() != null ? req.getEstimatedFare() : new BigDecimal("150000.00"));

        String overrideReason = input != null ? input.overrideReason() : null;
        String specialInstructions = input != null && input.specialInstructions() != null
                ? input.specialInstructions()
                : req.getAdditionalNotes();

        // 3. Create Operational Booking & Trip via existing BookingService
        QuickBookingRequest quickReq = new QuickBookingRequest(
                customer.getId(),
                null,
                null,
                "CUSTOMER_APP",
                req.getTripType(),
                req.getRouteId(),
                req.getRequestedPickupAt(),
                req.getReturnPickupAt(),
                null,
                req.getCharterHours(),
                req.getPickupAddress(),
                req.getPickupLat(),
                req.getPickupLng(),
                req.getDestinationAddress(),
                req.getDestinationLat(),
                req.getDestinationLng(),
                req.getPassengerCount(),
                req.getLuggageCount(),
                req.getLuggageNotes(),
                req.getFlightNumber(),
                req.getFlightScheduledAt(),
                req.getVehiclePreference(),
                agreedFare,
                overrideReason,
                specialInstructions,
                null
        );

        BookingDetailDto bookingDetail = bookingService.createQuickBooking(quickReq);

        // 4. Update created Booking entity with request links
        Booking booking = bookingMapper.selectById(bookingDetail.booking().getId());
        if (booking != null) {
            booking.setRequestId(req.getId());
            booking.setCustomerAccountId(req.getCustomerAccountId());
            booking.setBookingSource("CUSTOMER_APP");
            bookingMapper.updateById(booking);
        }

        String tripId = bookingDetail.trips() != null && !bookingDetail.trips().isEmpty()
                ? bookingDetail.trips().get(0).id() : null;
        String tripCode = bookingDetail.trips() != null && !bookingDetail.trips().isEmpty()
                ? bookingDetail.trips().get(0).tripCode() : null;

        // 5. Optional immediate driver & vehicle assignment if provided
        if (tripId != null && input != null && input.driverId() != null && !input.driverId().isBlank()
                && input.vehicleId() != null && !input.vehicleId().isBlank()) {
            dispatchService.assignTrip(tripId, new AssignTripRequest(
                    input.driverId(), input.vehicleId(), null, null, null, null, false, overrideReason
            ));
        }

        // 6. Update BookingRequest to CONFIRMED
        OffsetDateTime now = OffsetDateTime.now();
        req.setStatus("CONFIRMED");
        req.setAgreedFare(agreedFare);
        req.setResultingBookingId(bookingDetail.booking().getId());
        req.setReviewedBy(ownerUserId);
        req.setReviewedAt(now);
        req.setUpdatedAt(now);
        bookingRequestMapper.updateById(req);

        // 7. Push notification to Customer
        if (req.getCustomerAccountId() != null) {
            notificationService.notifyCustomerImmediate(
                    req.getCustomerAccountId(),
                    "BOOKING_REQUEST_CONFIRMED",
                    "BOOKING",
                    bookingDetail.booking().getId(),
                    "Pesanan Anda Dikonfirmasi!",
                    "Pesanan " + req.getRequestCode() + " telah disetujui. Tarif: Rp " + agreedFare.toPlainString() + "."
            );
        }

        auditService.log("BOOKING_REQUEST", req.getId(), "CONFIRM",
                "Owner confirmed request " + req.getRequestCode() + " into Booking " + bookingDetail.booking().getBookingCode(), null, req);

        return new ConfirmBookingResultDto(
                req.getId(),
                req.getRequestCode(),
                bookingDetail.booking().getId(),
                bookingDetail.booking().getBookingCode(),
                tripId,
                tripCode,
                agreedFare,
                "CONFIRMED"
        );
    }

    @Transactional
    public BookingRequestDetailDto rejectRequest(String id, RejectBookingRequestInput input, String ownerUserId) {
        BookingRequest req = bookingRequestMapper.selectById(id);
        if (req == null) {
            throw BusinessException.notFound("Permintaan pesanan tidak ditemukan: " + id);
        }
        if (!"PENDING".equalsIgnoreCase(req.getStatus())) {
            throw BusinessException.badRequest("ALREADY_REVIEWED",
                    "Permintaan ini sudah direview sebelumnya dengan status: " + req.getStatus());
        }

        OffsetDateTime now = OffsetDateTime.now();
        req.setStatus("REJECTED");
        req.setRejectionReason(input.rejectionReason().trim());
        req.setReviewedBy(ownerUserId);
        req.setReviewedAt(now);
        req.setUpdatedAt(now);
        bookingRequestMapper.updateById(req);

        // Push rejection alert to Customer
        if (req.getCustomerAccountId() != null) {
            notificationService.notifyCustomerImmediate(
                    req.getCustomerAccountId(),
                    "BOOKING_REQUEST_REJECTED",
                    "BOOKING_REQUEST",
                    req.getId(),
                    "Pesanan Tidak Dapat Dilayani",
                    "Mohon maaf, pesanan " + req.getRequestCode() + " tidak dapat dilayani: " + req.getRejectionReason()
            );
        }

        auditService.log("BOOKING_REQUEST", req.getId(), "REJECT",
                "Owner rejected request " + req.getRequestCode() + ": " + req.getRejectionReason(), null, req);

        Route route = req.getRouteId() != null ? routeMapper.selectById(req.getRouteId()) : null;
        return toDetailDto(req, route != null ? route.getName() : null);
    }

    // =========================================================================
    // Helpers
    // =========================================================================

    private Customer resolveOrCreateCustomer(BookingRequest req, String ownerUserId) {
        if (req.getCustomerId() != null && !req.getCustomerId().isBlank()) {
            Customer existing = customerMapper.selectById(req.getCustomerId());
            if (existing != null) {
                return existing;
            }
        }

        // Try lookup by phone
        Customer byPhone = customerMapper.selectOne(new LambdaQueryWrapper<Customer>()
                .eq(Customer::getPhone, req.getContactPhone())
                .or()
                .eq(Customer::getWhatsappPhone, req.getContactPhone())
                .last("LIMIT 1"));
        if (byPhone != null) {
            req.setCustomerId(byPhone.getId());
            bookingRequestMapper.updateById(req);
            return byPhone;
        }

        // Create new Customer record
        OffsetDateTime now = OffsetDateTime.now();
        Customer c = new Customer();
        c.setId(IdGenerator.newId());
        c.setName(req.getContactName());
        c.setPhone(req.getContactPhone());
        c.setWhatsappPhone(req.getContactPhone());
        c.setPreferredVehicleType(req.getVehiclePreference());
        c.setIsActive(true);
        c.setCreatedBy(ownerUserId);
        c.setUpdatedBy(ownerUserId);
        c.setCreatedAt(now);
        c.setUpdatedAt(now);
        c.setVersion(0L);
        customerMapper.insert(c);

        req.setCustomerId(c.getId());
        bookingRequestMapper.updateById(req);

        // Link customer account if present
        if (req.getCustomerAccountId() != null) {
            CustomerAccount acc = customerAccountMapper.selectById(req.getCustomerAccountId());
            if (acc != null && acc.getCustomerId() == null) {
                acc.setCustomerId(c.getId());
                acc.setUpdatedAt(now);
                customerAccountMapper.updateById(acc);
            }
        }

        return c;
    }

    private Map<String, String> listRouteNames() {
        return routeMapper.selectList(null).stream()
                .collect(Collectors.toMap(Route::getId, Route::getName, (a, b) -> a));
    }

    private BookingRequestDetailDto toDetailDto(BookingRequest r, String routeName) {
        return new BookingRequestDetailDto(
                r.getId(),
                r.getRequestCode(),
                r.getCustomerId(),
                r.getCustomerAccountId(),
                r.getContactName(),
                r.getContactPhone(),
                r.getTripType(),
                r.getRouteId(),
                routeName,
                r.getRequestedPickupAt(),
                r.getReturnPickupAt(),
                r.getCharterHours(),
                r.getPickupAddress(),
                r.getPickupLat(),
                r.getPickupLng(),
                r.getDestinationAddress(),
                r.getDestinationLat(),
                r.getDestinationLng(),
                r.getPassengerCount(),
                r.getLuggageCount(),
                r.getLuggageNotes(),
                r.getVehiclePreference(),
                r.getFlightNumber(),
                r.getFlightScheduledAt(),
                r.getAdditionalNotes(),
                r.getEstimatedFare(),
                r.getAgreedFare(),
                r.getStatus(),
                r.getReviewedBy(),
                r.getReviewedAt(),
                r.getRejectionReason(),
                r.getResultingBookingId(),
                r.getCreatedAt()
        );
    }
}
