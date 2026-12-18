package com.mandiritransport.ops.customer.controller;

import com.mandiritransport.ops.auth.SecurityUser;
import com.mandiritransport.ops.auth.SecurityUtils;
import com.mandiritransport.ops.common.api.ApiResponse;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerAuthResponse;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerFcmTokenRequest;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerLoginRequest;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerPassengerDto;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerPassengerRequest;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerProfileDto;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerRegisterRequest;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.UpdateCustomerProfileRequest;
import com.mandiritransport.ops.customer.service.CustomerAuthService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/customer/auth")
public class CustomerAuthController {

    private final CustomerAuthService authService;

    public CustomerAuthController(CustomerAuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ApiResponse<CustomerAuthResponse> register(@Valid @RequestBody CustomerRegisterRequest req) {
        return ApiResponse.ok(authService.register(req));
    }

    @PostMapping("/login")
    public ApiResponse<CustomerAuthResponse> login(@Valid @RequestBody CustomerLoginRequest req) {
        return ApiResponse.ok(authService.login(req));
    }

    @GetMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<CustomerProfileDto> getProfile() {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(authService.getProfile(su.customerAccountId()));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<CustomerProfileDto> updateProfile(@RequestBody UpdateCustomerProfileRequest req) {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(authService.updateProfile(su.customerAccountId(), req));
    }

    @PostMapping("/fcm-token")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<Map<String, Object>> updateFcmToken(@Valid @RequestBody CustomerFcmTokenRequest req) {
        SecurityUser su = SecurityUtils.requireCustomer();
        authService.updateFcmToken(su.customerAccountId(), req.fcmToken());
        return ApiResponse.ok(Map.of("updated", true));
    }

    @GetMapping("/passengers")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<List<CustomerPassengerDto>> listPassengers() {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(authService.listPassengers(su.customerAccountId()));
    }

    @PostMapping("/passengers")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<CustomerPassengerDto> addPassenger(@Valid @RequestBody CustomerPassengerRequest req) {
        SecurityUser su = SecurityUtils.requireCustomer();
        return ApiResponse.ok(authService.addPassenger(su.customerAccountId(), req));
    }

    @DeleteMapping("/passengers/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ApiResponse<Map<String, Object>> deletePassenger(@PathVariable String id) {
        SecurityUser su = SecurityUtils.requireCustomer();
        authService.deletePassenger(su.customerAccountId(), id);
        return ApiResponse.ok(Map.of("deleted", true));
    }
}

