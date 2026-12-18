package com.mandiritransport.ops.auth;

public record SecurityUser(
        String userId,
        String username,
        String fullName,
        String phone,
        String role,
        String driverId,
        String customerId,
        String customerAccountId
) {
    public SecurityUser(String userId, String username, String fullName, String phone, String role, String driverId) {
        this(userId, username, fullName, phone, role, driverId, null, null);
    }

    public boolean isOwner() {
        return "OWNER".equalsIgnoreCase(role);
    }

    public boolean isDriver() {
        return "DRIVER".equalsIgnoreCase(role);
    }

    public boolean isCustomer() {
        return "CUSTOMER".equalsIgnoreCase(role);
    }
}
