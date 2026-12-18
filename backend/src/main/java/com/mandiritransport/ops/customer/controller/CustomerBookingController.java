package com.mandiritransport.ops.customer.controller;

import com.mandiritransport.ops.auth.SecurityUser;
import com.mandiritransport.ops.auth.SecurityUtils;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.BookingRequestDetailDto;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.CreateBookingRequest;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.CustomerBookingSummaryDto;
import com.mandiritransport.ops.booking.service.BookingRequestService;
import com.mandiritransport.ops.common.api.ApiResponse;
import com.mandiritransport.ops.customer.entity.CustomerAccount;
import com.mandiritransport.ops.customer.mapper.CustomerAccountMapper;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/customer")
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerBookingController {

    private final BookingRequestService bookingRequestService;
    private final CustomerAccountMapper customerAccountMapper;

    public CustomerBookingController(BookingRequestService bookingRequestService,
                                     CustomerAccountMapper customerAccountMapper) {
        this.bookingRequestService = bookingRequestService;
        this.customerAccountMapper = customerAccountMapper;
    }

    @PostMapping("/booking-requests")
    public ApiResponse<BookingRequestDetailDto> submitBookingRequest(@Valid @RequestBody CreateBookingRequest req) {
        SecurityUser su = SecurityUtils.requireCustomer();
        CustomerAccount account = customerAccountMapper.selectById(su.customerAccountId());
        return ApiResponse.ok(bookingRequestService.createRequest(account, req));
    }

    @GetMapping("/booking-requests")
    public ApiResponse<List<BookingRequestDetailDto>> listBookingRequests(
            @RequestParam(value = "status", required = false) String status) {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(bookingRequestService.listCustomerRequests(su.customerAccountId(), status));
    }

    @GetMapping("/booking-requests/{id}")
    public ApiResponse<BookingRequestDetailDto> getBookingRequest(@PathVariable String id) {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(bookingRequestService.getCustomerRequest(su.customerAccountId(), id));
    }

    @PostMapping("/booking-requests/{id}/cancel")
    public ApiResponse<BookingRequestDetailDto> cancelBookingRequest(@PathVariable String id) {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(bookingRequestService.cancelCustomerRequest(su.customerAccountId(), id));
    }

    @GetMapping("/bookings")
    public ApiResponse<List<CustomerBookingSummaryDto>> listMyBookings(
            @RequestParam(value = "status", required = false) String status) {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(bookingRequestService.listCustomerBookings(su.customerAccountId(), status));
    }

    @GetMapping("/bookings/{id}")
    public ApiResponse<CustomerBookingSummaryDto> getMyBooking(@PathVariable String id) {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(bookingRequestService.getCustomerBooking(su.customerAccountId(), id));
    }
}

