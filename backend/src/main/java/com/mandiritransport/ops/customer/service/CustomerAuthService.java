package com.mandiritransport.ops.customer.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.mandiritransport.ops.auth.JwtService;
import com.mandiritransport.ops.common.audit.AuditService;
import com.mandiritransport.ops.common.exception.BusinessException;
import com.mandiritransport.ops.common.util.IdGenerator;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerAuthResponse;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerLoginRequest;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerPassengerDto;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerPassengerRequest;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerProfileDto;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.CustomerRegisterRequest;
import com.mandiritransport.ops.customer.dto.CustomerAuthDtos.UpdateCustomerProfileRequest;
import com.mandiritransport.ops.customer.entity.Customer;
import com.mandiritransport.ops.customer.entity.CustomerAccount;
import com.mandiritransport.ops.customer.entity.CustomerPassenger;
import com.mandiritransport.ops.customer.mapper.CustomerAccountMapper;
import com.mandiritransport.ops.customer.mapper.CustomerMapper;
import com.mandiritransport.ops.customer.mapper.CustomerPassengerMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class CustomerAuthService {

    private final CustomerAccountMapper accountMapper;
    private final CustomerPassengerMapper passengerMapper;
    private final CustomerMapper customerMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;

    public CustomerAuthService(CustomerAccountMapper accountMapper,
                               CustomerPassengerMapper passengerMapper,
                               CustomerMapper customerMapper,
                               PasswordEncoder passwordEncoder,
                               JwtService jwtService,
                               AuditService auditService) {
        this.accountMapper = accountMapper;
        this.passengerMapper = passengerMapper;
        this.customerMapper = customerMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditService = auditService;
    }

    @Transactional
    public CustomerAuthResponse register(CustomerRegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        String normalizedPhone = normalizePhone(req.phone());

        // 1. Check uniqueness in customer_accounts
        CustomerAccount existingEmail = accountMapper.selectOne(new LambdaQueryWrapper<CustomerAccount>()
                .eq(CustomerAccount::getEmail, normalizedEmail)
                .last("LIMIT 1"));
        if (existingEmail != null) {
            throw BusinessException.badRequest("EMAIL_ALREADY_EXISTS", "Email sudah terdaftar. Silakan login.");
        }

        CustomerAccount existingPhone = accountMapper.selectOne(new LambdaQueryWrapper<CustomerAccount>()
                .eq(CustomerAccount::getPhone, normalizedPhone)
                .last("LIMIT 1"));
        if (existingPhone != null) {
            throw BusinessException.badRequest("PHONE_ALREADY_EXISTS", "Nomor telepon sudah terdaftar. Silakan login.");
        }

        // 2. Check if normalized phone matches existing business customer profile
        Customer matchedBusinessCustomer = findMatchingBusinessCustomer(normalizedPhone);

        OffsetDateTime now = OffsetDateTime.now();
        CustomerAccount account = new CustomerAccount();
        account.setId(IdGenerator.newId());
        account.setEmail(normalizedEmail);
        account.setPhone(normalizedPhone);
        account.setPasswordHash(passwordEncoder.encode(req.password()));
        account.setFullName(req.fullName().trim());
        account.setIsActive(true);
        account.setCreatedAt(now);
        account.setUpdatedAt(now);
        account.setVersion(0L);

        if (matchedBusinessCustomer != null) {
            account.setCustomerId(matchedBusinessCustomer.getId());
            account.setIsVerified(true); // Pre-matched with established customer record
        } else {
            account.setCustomerId(null);
            account.setIsVerified(true);
        }

        accountMapper.insert(account);

        // 3. Create default self passenger
        CustomerPassenger selfPassenger = new CustomerPassenger();
        selfPassenger.setId(IdGenerator.newId());
        selfPassenger.setCustomerAccountId(account.getId());
        selfPassenger.setName(account.getFullName());
        selfPassenger.setPhone(account.getPhone());
        selfPassenger.setRelationship("SELF");
        selfPassenger.setIsDefault(true);
        selfPassenger.setCreatedAt(now);
        selfPassenger.setUpdatedAt(now);
        passengerMapper.insert(selfPassenger);

        auditService.log("CUSTOMER_ACCOUNT", account.getId(), "REGISTER",
                "Customer self-registered: " + account.getEmail(), null, account);

        String token = jwtService.generateCustomerToken(account);
        return new CustomerAuthResponse(token, toProfileDto(account));
    }

    public CustomerAuthResponse login(CustomerLoginRequest req) {
        String identifier = req.emailOrPhone().trim();
        String normalizedPhone = normalizePhone(identifier);

        CustomerAccount account = accountMapper.selectOne(new LambdaQueryWrapper<CustomerAccount>()
                .eq(CustomerAccount::getEmail, identifier.toLowerCase())
                .or()
                .eq(CustomerAccount::getPhone, normalizedPhone)
                .or()
                .eq(CustomerAccount::getPhone, identifier)
                .last("LIMIT 1"));

        if (account == null || Boolean.FALSE.equals(account.getIsActive())) {
            throw BusinessException.unauthorized("Email/telepon atau password tidak sesuai.");
        }

        if (!passwordEncoder.matches(req.password(), account.getPasswordHash())) {
            throw BusinessException.unauthorized("Email/telepon atau password tidak sesuai.");
        }

        String token = jwtService.generateCustomerToken(account);
        return new CustomerAuthResponse(token, toProfileDto(account));
    }

    public CustomerProfileDto getProfile(String accountId) {
        CustomerAccount account = accountMapper.selectById(accountId);
        if (account == null) {
            throw BusinessException.notFound("Akun pelanggan tidak ditemukan.");
        }
        return toProfileDto(account);
    }

    @Transactional
    public CustomerProfileDto updateProfile(String accountId, UpdateCustomerProfileRequest req) {
        CustomerAccount account = accountMapper.selectById(accountId);
        if (account == null) {
            throw BusinessException.notFound("Akun pelanggan tidak ditemukan.");
        }
        if (req.fullName() != null && !req.fullName().isBlank()) {
            account.setFullName(req.fullName().trim());
        }
        if (req.phone() != null && !req.phone().isBlank()) {
            account.setPhone(normalizePhone(req.phone()));
        }
        account.setUpdatedAt(OffsetDateTime.now());
        accountMapper.updateById(account);
        return toProfileDto(account);
    }

    @Transactional
    public void updateFcmToken(String accountId, String fcmToken) {
        CustomerAccount account = accountMapper.selectById(accountId);
        if (account != null) {
            account.setFcmToken(fcmToken);
            account.setUpdatedAt(OffsetDateTime.now());
            accountMapper.updateById(account);
        }
    }

    public List<CustomerPassengerDto> listPassengers(String accountId) {
        return passengerMapper.selectList(new LambdaQueryWrapper<CustomerPassenger>()
                .eq(CustomerPassenger::getCustomerAccountId, accountId)
                .orderByDesc(CustomerPassenger::getIsDefault)
                .orderByAsc(CustomerPassenger::getName))
                .stream()
                .map(this::toPassengerDto)
                .toList();
    }

    @Transactional
    public CustomerPassengerDto addPassenger(String accountId, CustomerPassengerRequest req) {
        CustomerPassenger p = new CustomerPassenger();
        p.setId(IdGenerator.newId());
        p.setCustomerAccountId(accountId);
        p.setName(req.name().trim());
        p.setPhone(req.phone() != null ? req.phone().trim() : null);
        p.setRelationship(req.relationship() != null ? req.relationship().trim().toUpperCase() : "FAMILY");
        p.setNotes(req.notes());
        p.setIsDefault(Boolean.TRUE.equals(req.isDefault()));
        p.setCreatedAt(OffsetDateTime.now());
        p.setUpdatedAt(OffsetDateTime.now());
        passengerMapper.insert(p);
        return toPassengerDto(p);
    }

    @Transactional
    public void deletePassenger(String accountId, String passengerId) {
        CustomerPassenger p = passengerMapper.selectById(passengerId);
        if (p != null && accountId.equals(p.getCustomerAccountId())) {
            passengerMapper.deleteById(passengerId);
        }
    }

    private Customer findMatchingBusinessCustomer(String phone) {
        return customerMapper.selectOne(new LambdaQueryWrapper<Customer>()
                .eq(Customer::getPhone, phone)
                .or()
                .eq(Customer::getWhatsappPhone, phone)
                .last("LIMIT 1"));
    }

    private String normalizePhone(String raw) {
        if (raw == null) return "";
        String clean = raw.replaceAll("[^0-9+]", "");
        if (clean.startsWith("08")) {
            clean = "+62" + clean.substring(1);
        } else if (clean.startsWith("62")) {
            clean = "+" + clean;
        }
        return clean;
    }

    private CustomerProfileDto toProfileDto(CustomerAccount account) {
        List<CustomerPassengerDto> passengers = listPassengers(account.getId());
        return new CustomerProfileDto(
                account.getId(),
                account.getCustomerId(),
                account.getFullName(),
                account.getPhone(),
                account.getEmail(),
                account.getIsVerified(),
                account.getCustomerId() != null,
                passengers
        );
    }

    private CustomerPassengerDto toPassengerDto(CustomerPassenger p) {
        return new CustomerPassengerDto(
                p.getId(),
                p.getName(),
                p.getPhone(),
                p.getRelationship(),
                p.getNotes(),
                p.getIsDefault()
        );
    }
}

