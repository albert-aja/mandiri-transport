package com.mandiritransport.ops.customer.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class CustomerAuthDtos {

    private CustomerAuthDtos() {}

    public record CustomerRegisterRequest(
            @NotBlank(message = "Nama lengkap wajib diisi")
            String fullName,

            @NotBlank(message = "Nomor telepon wajib diisi")
            String phone,

            @NotBlank(message = "Email wajib diisi")
            @Email(message = "Format email tidak valid")
            String email,

            @NotBlank(message = "Password wajib diisi")
            @Size(min = 6, message = "Password minimal 6 karakter")
            String password
    ) {}

    public record CustomerLoginRequest(
            @NotBlank(message = "Email atau nomor telepon wajib diisi")
            String emailOrPhone,

            @NotBlank(message = "Password wajib diisi")
            String password
    ) {}

    public record CustomerProfileDto(
            String id,
            String customerId,
            String fullName,
            String phone,
            String email,
            Boolean isVerified,
            Boolean isLinkedToBusinessProfile,
            List<CustomerPassengerDto> passengers
    ) {}

    public record CustomerAuthResponse(
            String token,
            CustomerProfileDto profile
    ) {}

    public record UpdateCustomerProfileRequest(
            String fullName,
            String phone
    ) {}

    public record CustomerPassengerRequest(
            @NotBlank(message = "Nama penumpang wajib diisi")
            String name,
            String phone,
            String relationship,
            String notes,
            Boolean isDefault
    ) {}

    public record CustomerPassengerDto(
            String id,
            String name,
            String phone,
            String relationship,
            String notes,
            Boolean isDefault
    ) {}

    public record CustomerFcmTokenRequest(
            @NotBlank(message = "FCM token wajib diisi")
            String fcmToken
    ) {}

    public record VerifyPhoneRequest(
            @NotBlank(message = "Kode verifikasi wajib diisi")
            String verificationCode
    ) {}
}

