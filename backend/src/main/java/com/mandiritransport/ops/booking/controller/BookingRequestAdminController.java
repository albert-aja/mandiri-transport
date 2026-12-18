package com.mandiritransport.ops.booking.controller;

import com.mandiritransport.ops.auth.SecurityUser;
import com.mandiritransport.ops.auth.SecurityUtils;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.BookingRequestDetailDto;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.ConfirmBookingRequestInput;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.ConfirmBookingResultDto;
import com.mandiritransport.ops.booking.dto.BookingRequestDtos.RejectBookingRequestInput;
import com.mandiritransport.ops.booking.service.BookingRequestService;
import com.mandiritransport.ops.common.api.ApiResponse;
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
@RequestMapping("/api/v1/booking-requests")
@PreAuthorize("hasRole('OWNER')")
public class BookingRequestAdminController {

    private final BookingRequestService bookingRequestService;

    public BookingRequestAdminController(BookingRequestService bookingRequestService) {
        this.bookingRequestService = bookingRequestService;
    }

    @GetMapping
    public ApiResponse<List<BookingRequestDetailDto>> listInboundRequests(
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "q", required = false) String q) {
        return ApiResponse.ok(bookingRequestService.listInboundRequests(status, q));
    }

    @GetMapping("/{id}")
    public ApiResponse<BookingRequestDetailDto> getInboundRequest(@PathVariable String id) {
        return ApiResponse.ok(bookingRequestService.getInboundRequest(id));
    }

    @PostMapping("/{id}/confirm")
    public ApiResponse<ConfirmBookingResultDto> confirmRequest(
            @PathVariable String id,
            @RequestBody(required = false) ConfirmBookingRequestInput input) {
        SecurityUser owner = SecurityUtils.requireOwner();
        return ApiResponse.ok(bookingRequestService.confirmRequest(id, input, owner.userId()));
    }

    @PostMapping("/{id}/reject")
    public ApiResponse<BookingRequestDetailDto> rejectRequest(
            @PathVariable String id,
            @Valid @RequestBody RejectBookingRequestInput input) {
        SecurityUser owner = SecurityUtils.requireOwner();
        return ApiResponse.ok(bookingRequestService.rejectRequest(id, input, owner.userId()));
    }
}

