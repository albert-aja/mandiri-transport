# Mandiri Transport — Authentication & Permissions Specification

## 1. Identity & RBAC Matrix

Mandiri Transport enforces a clean three-role security architecture:

```mermaid
graph TD
    User([User Inbound Request]) --> CheckAuth{Bearer JWT?}
    CheckAuth -->|No| Reject401[HTTP 401 Unauthorized]
    CheckAuth -->|Yes| DecodeJWT[Decode JWT Claims & Role]

    DecodeJWT --> RoleCheck{Role Evaluator}
    RoleCheck -->|ROLE_OWNER| OwnerPerms[Owner Permissions<br/>Full Dispatch, Pricing, Fleet, BI, Settings]
    RoleCheck -->|ROLE_DRIVER| DriverPerms[Driver Permissions<br/>Assigned Trips, GPS, 1-Tap Inspection, Cash Handover]
    RoleCheck -->|ROLE_CUSTOMER| CustomerPerms[Customer Permissions<br/>Own Profile, Submit Requests, Own Booking Status]
```

### Role Permissions Comparison:

| Feature / Resource Area | `ROLE_OWNER` | `ROLE_DRIVER` | `ROLE_CUSTOMER` |
|---|---|---|---|
| **Manual Quick Booking (30s)** | Full Access | No Access | No Access |
| **Review Customer Requests** | Full Access (Confirm/Reject) | No Access | No Access |
| **Driver & Fleet Dispatch** | Full Access | Read-Only (Self Only) | No Access |
| **Conflict Override** | Authorized | No Access | No Access |
| **Trip Execution & Status** | Full Access | Self Assigned Trips Only | No Access (Read Status Only) |
| **Active GPS Reporting** | View All Active | Transmit Own Coordinates | View Masked ETA |
| **Customer Operational Notes** | Full Read/Write | Read-Only (if visible) | No Access |
| **Cash Handover Confirmation** | Authorized | Submit Handover Only | No Access |
| **Cost Formulas & Profitability**| Full Access | No Access | No Access |
| **Submit Ride Request** | No Access (Use Manual Booking)| No Access | Full Access |
| **Customer Profile & Passengers**| No Access | No Access | Self Profile Only |

---

## 2. Customer Authentication & Account Linking

### 2.1 The Two-Tier Customer Model
1. **Business Profile (`customers`):** Represents the commercial relationship. Tracks company affiliations, negotiated tariffs, and operational preferences. Can exist without any app account.
2. **App Account (`customer_accounts`):** Stores login credentials (email, phone, BCrypt password hash), session tokens, and verification status.

```mermaid
flowchart LR
    A[New Customer App Registration] --> B{Phone exists in customers?}
    B -->|Yes| C[Send WhatsApp/SMS Verification PIN]
    C --> D{PIN Verified?}
    D -->|Yes| E[Link customer_accounts.customer_id = customers.id]
    D -->|No| F[Remain Unlinked Account]
    B -->|No| G[Remain Unlinked Account]

    F --> H[First Confirmed Booking Creates New Linked customers Profile]
    G --> H
```

### 2.2 Security Invariant on Account Linking:
An app account is **never** automatically linked to an existing business customer profile based purely on user input. To prevent identity spoofing or unauthorized access to corporate billing agreements, linking requires verified phone possession (OTP) or Owner manual association in the Web Management Console.

---

## 3. JWT Architecture & Token Structure

### 3.1 Claims Structure:
- **`sub`:** Unique user identifier (`app_users.id` or `customer_accounts.id`).
- **`role`:** `OWNER`, `DRIVER`, or `CUSTOMER`.
- **`driverId`:** Populated for `DRIVER` users (enables sub-millisecond database scoping without secondary lookups).
- **`customerId`:** Populated for `CUSTOMER` users linked to a business profile.
- **`iss`:** `mandiri-transport-ops`
- **`exp`:** 7 days (stateless rolling session).

### 3.2 Dual-Mode Auth Implementation:
- **Production Mode:** Verifies Supabase HS256 JWT assertions or backend-issued HMAC-SHA256 tokens using `JwtService`.
- **Development Mode (`app.security.dev-auth-enabled: true`):** Allows 1-tap persona switching via `POST /api/v1/auth/dev-login` without third-party internet connectivity.

---

## 4. Multi-Device Device Token & Notification Security

To prevent cross-driver or cross-customer notification leaks (e.g., when drivers swap physical company smartphones at shift handover):
1. **Unbind on Re-login:** When user `B` logs into a device that previously had user `A`'s FCM token, `AuthController.registerFcmToken` atomically sets `is_active = false` for that token on user `A`'s record and binds it exclusively to user `B`.
2. **Explicit Logout Cleanup:** `POST /api/v1/auth/fcm-token/unregister` deactivates the device token immediately upon logout.
3. **Dead Token Pruning:** If FCM HTTP v1 returns `UNREGISTERED` or `NOT_FOUND` (HTTP 404), the token is marked inactive immediately, preventing wasted cloud roundtrips.

