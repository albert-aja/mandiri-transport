# Mandiri Transport — Existing System Audit & Expansion Gap Analysis

## 1. Audit Overview & Methodology

This audit evaluates the codebase of **Mandiri Transport** as of November 2026 prior to multi-platform expansion. The inspection covers:
1. `backend/` (Java 21, Spring Boot 3.4.3, MyBatis-Plus 3.5.9, Flyway V1–V4).
2. `mobile/` (Flutter 3.44, Riverpod, Offline-first architecture).
3. `admin-web/` (React + TypeScript components).
4. `supabase/` (PostgreSQL optimizations and GiST indexing).
5. All 20 existing backend tests and 17 mobile widget/unit tests (100% passing).

---

## 2. Existing Implemented Functionality

The existing system provides a production-grade foundation for transport operations:

```mermaid
classDiagram
    class AppUser {
        +String id
        +String username
        +String role (OWNER, DRIVER)
        +String phone
        +Boolean isActive
    }

    class Customer {
        +String id
        +String name
        +String phone
        +String whatsappPhone
        +String preferredVehicleType
    }

    class Booking {
        +String id
        +String bookingCode
        +String customerId
        +String tripType
        +OffsetDateTime requestedPickupAt
        +BigDecimal agreedFare
        +String status
    }

    class Trip {
        +String id
        +String tripCode
        +String bookingId
        +String driverId
        +String vehicleId
        +OffsetDateTime reservedStartAt
        +OffsetDateTime reservedEndAt
        +String status
        +String paymentStatus
        +String cashCustodyStatus
    }

    class Driver {
        +String id
        +String userId
        +String driverCode
        +String availabilityStatus
    }

    class Vehicle {
        +String id
        +String registrationNumber
        +String vehicleType
        +String status
    }

    AppUser <|-- Driver : references
    Customer "1" --> "*" Booking : creates
    Booking "1" --> "1..*" Trip : generates legs
    Driver "1" --> "*" Trip : executes
    Vehicle "1" --> "*" Trip : assigned to
```

### 2.1 Backend Operational Core:
- **Authentication & Security:** Stateless JWT security with dual-mode authentication (Supabase HS256 tokens in production, `/api/v1/auth/dev-login` for fast local testing). Method-level authorization via `@PreAuthorize("hasRole('OWNER')")`.
- **Customer Profiles & Notes:** Dedicated `customers`, `customer_addresses`, and categorized `customer_notes` (`PREFERENCE`, `OPERATIONAL`, `LUGGAGE`, `TIMING`) with `visible_to_drivers` flags.
- **Vehicles & Drivers:** Comprehensive vehicle lifecycle management (`vehicles`, `vehicle_documents`, `vehicle_maintenance_schedules`, `vehicle_maintenance_logs`, `vehicle_expenses`) and driver availability windows (`driver_unavailability_windows`).
- **5-Tier Pricing Engine:** Customer+Route agreement -> Customer general agreement -> Route pricing rule -> Standard calculation -> Manual negotiated fare. Immutable fare snapshot on every trip.
- **Dispatch & Reservation Windows:** Buffered windows (`prep_buffer_min` + `estimated_duration_min` + `arrival_buffer_min` + `reposition_buffer_min`). Detects driver and vehicle schedule collisions and returns HTTP 409 `SCHEDULE_CONFLICT`.
- **Field Tools & Telemetry:** Active-trip-only GPS tracking, start/end odometer reconciliation, 1-tap vehicle inspection ("Semua Aman"), Lost & Found tracking, and SOS emergency alerts.
- **Money Management (Strictly Non-Banking):** Independent customer payment ledger (`trip_payments`) and driver cash custody tracking (`HELD_BY_DRIVER`, `cash_handovers`, `cash_handover_items`). Operating cost formula engine with versioning (`cost_formula_versions`).
- **Push Notification Infrastructure:** Zero-bloat FCM HTTP v1 gateway (`FirebaseHttpV1PushGateway.java`) supporting RS256 OAuth2 token assertions and multi-device token registration (`user_fcm_devices`). Scheduled scanner for upcoming pickups, document expiries, maintenance due, and outstanding cash handovers.
- **Flight Information:** FlightAware token extraction, AES-256-GCM encrypted token storage, polling client, recursive JSON diff engine, and today's flight schedule aggregation (`GET /api/v1/trips/today-flights`).

### 2.2 Mobile Application (`mobile/`):
- **Role-Based Interfaces:** `OwnerShell` (5 operational tabs: Dashboard, Dispatch Simulator, Customers, Finance/Fleet, BI) and `DriverShell` (Today's Assigned Trips, Road Action Sheet, Cash Handover, Full-Screen KNO Signboard).
- **Offline Outbox & Idempotency:** SQLite/SharedPreferences offline store (`OfflineStore`) queuing mutations with client-generated UUIDs (`X-Client-Mutation-Id`).
- **Bilingual & Theme Systems:** Bahasa Indonesia and English localization (`AppStrings`), manual user-controlled Light/Dark theme (zero auto-switch).

---

## 3. Existing Partially Implemented or Incomplete Functionality

| Module | Current State | Gap for Multi-Platform Expansion |
|---|---|---|
| **Admin Web (`admin-web/`)** | Contains only `FlightAwareResearchConsole.tsx` component and associated types/API client. No routing, dashboard, or management views. | Needs complete web dashboard, booking request inbox, dispatch matrix, customer management, fleet view, and financial reporting. |
| **Customer Experience** | No customer-facing mobile application exists. Customers interact solely via WhatsApp or direct phone calls with the Owner. | Needs dedicated Flutter customer mobile app with login, profile, ride request submission, and booking status tracking. |
| **Booking Creation Lifecycle** | Bookings are created directly in `CONFIRMED` status via Quick Booking by the Owner. No customer request staging exists. | Needs `booking_requests` entity, `PENDING` request state, review actions (confirm/reject), and customer request inbox. |
| **Customer Identity & Auth** | `customers` table stores business contacts without credentials. `app_users` only has `OWNER` and `DRIVER` roles. | Needs customer registration/login, secure customer account linking to existing customer profiles, and `ROLE_CUSTOMER` RBAC. |

---

## 4. Reusable Components & Services

The multi-platform expansion directly reuses the existing backend infrastructure without rewriting:
1. **`BookingService`:** Reused to generate operational `Booking` and `Trip` records upon Owner confirmation of customer requests.
2. **`PricingEngineService`:** Reused to calculate estimated fares when reviewing customer requests.
3. **`DispatchService`:** Reused to validate vehicle and driver reservation windows and prevent schedule conflicts.
4. **`NotificationService` & `FirebaseHttpV1PushGateway`:** Reused to push real-time booking confirmation and driver assignment alerts to customers and operational notices to owners/drivers.
5. **`TripService` & `FlightHelper`:** Reused for flight tracking and schedule change notices.
6. **`medan_seed_data.dart` & `OfflineStore`:** Reusable patterns for Flutter customer app state management.

---

## 5. Existing Database Schema Mapping

```mermaid
erDiagram
    app_users ||--o{ user_fcm_devices : registers
    app_users ||--o| drivers : links_user
    customers ||--o{ customer_addresses : has
    customers ||--o{ customer_notes : has
    customers ||--o{ customer_pricing_agreements : negotiates
    customers ||--o{ bookings : places
    routes ||--o{ route_pricing_rules : prices
    bookings ||--o{ trips : generates
    drivers ||--o{ trips : executes
    vehicles ||--o{ trips : assigned_to
    trips ||--o{ trip_payments : records
    trips ||--o{ trip_expenses : incurs
    trips ||--o{ vehicle_inspections : inspects
    trips ||--o{ lost_and_found_items : logs
    drivers ||--o{ cash_handovers : submits
```

### Table Inventory (34 Existing Tables):
1. **Identity & Access:** `app_users`, `user_fcm_devices`.
2. **Customers:** `customers`, `customer_addresses`, `customer_notes`, `whatsapp_templates`.
3. **Drivers:** `drivers`, `driver_unavailability_windows`.
4. **Fleet:** `vehicles`, `vehicle_documents`, `vehicle_maintenance_schedules`, `vehicle_maintenance_logs`, `vehicle_expenses`.
5. **Pricing & Routes:** `routes`, `standard_pricing_configs`, `route_pricing_rules`, `customer_pricing_agreements`.
6. **Bookings & Audits:** `booking_templates`, `bookings`, `fare_override_audits`, `audit_logs`.
7. **Trips & Field:** `trips`, `trip_stops`, `trip_status_history`, `trip_gps_points`, `vehicle_inspections`, `lost_and_found_items`.
8. **Finance & Cost:** `trip_payments`, `cash_handovers`, `cash_handover_items`, `trip_expenses`, `cost_formula_versions`, `cost_formula_components`, `trip_cost_snapshots`, `trip_cost_snapshot_items`.
9. **Flight Tracking:** `flight_tracking_credentials`, `flight_tracking_poll_logs`.
10. **Sync & Notifications:** `sync_mutations_log`, `sync_conflict_records`, `notifications`, `notification_settings`.

---

## 6. Backward Compatibility & Security Assessment

### 6.1 Backward Compatibility Protections:
- **Zero Breaking Schema Changes:** Database migrations are strictly additive (`V5__customer_expansion.sql`).
- **Owner Manual Booking Untouched:** `/api/v1/bookings/quick` remains 100% operational, requiring no customer account or request approval.
- **Existing Mobile App Preserved:** No existing endpoints or response fields are altered or removed.

### 6.2 Security Invariants:
- **Authorization Isolation:** Customer tokens cannot query `/api/v1/trips`, `/api/v1/drivers`, `/api/v1/bi/*`, or internal financial endpoints.
- **Data Filtering:** Customer booking endpoints return only public customer fields. Internal notes, driver cash custody, vehicle maintenance history, and profitability data are never serialized to customer clients.
- **Account Linking Protection:** Customer account registration must not automatically attach to existing customer profiles without phone/email verification to prevent impersonation.

