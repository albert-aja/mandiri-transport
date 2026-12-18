# Mandiri Transport — System Architecture Specification

## 1. High-Level Architectural Model

Mandiri Transport adheres to a **Modular Monolith Backend** pattern paired with **Decoupled Frontend Clients**. This architecture avoids the operational complexity of distributed microservices while maintaining clean domain boundaries, unified database consistency, and centralized business rule enforcement.

```mermaid
graph TB
    subgraph ClientLayer["Frontend Clients (Decoupled & Independently Deployable)"]
        A[Owner / Driver Mobile App<br/>Flutter 3.44]
        B[Management Web Portal<br/>React + TypeScript]
        C[Customer Mobile App<br/>Flutter 3.44]
    end

    subgraph SecurityGateway["Spring Security Gateway & JWT Interceptor"]
        JWT[Stateless JWT Filter]
        RBAC[RBAC Enforcement<br/>ROLE_OWNER / ROLE_DRIVER / ROLE_CUSTOMER]
    end

    subgraph BackendModules["Modular Monolith Services (Spring Boot 3.4)"]
        M1[Auth & Identity Module]
        M2[Customer Module]
        M3[Booking & Request Module]
        M4[Dispatch & Schedule Conflict Engine]
        M5[Pricing Waterfall Engine]
        M6[Trip Execution & Active GPS Tracking]
        M7[Finance & Profitability Engine]
        M8[FCM Push Notification Gateway]
        M9[Flight Tracking & Research Adapter]
        M10[Offline Sync & Conflict Engine]
    end

    subgraph PersistenceLayer["Database & Storage (Supabase PostgreSQL 16)"]
        DB[(PostgreSQL Database<br/>Flyway V1-V5 Migrations<br/>GiST Reservation Windows)]
        FCM[(Firebase Cloud Messaging<br/>HTTP v1 OAuth2)]
    end

    A -->|Bearer JWT /dev-login| JWT
    B -->|Bearer JWT| JWT
    C -->|Bearer JWT /register| JWT

    JWT --> RBAC
    RBAC --> BackendModules

    M3 --> M4
    M3 --> M5
    M4 --> M6
    M6 --> M7
    M8 --> FCM
    BackendModules --> DB
```

---

## 2. Centralized Business Logic Invariant

A core architectural invariant of Mandiri Transport is that **all authoritative business logic lives strictly within the backend services**:
1. **Pricing Decisions:** Frontends never calculate or guarantee final tariffs. Suggested fares follow the 5-Tier Pricing Engine (`PricingEngineService`) running on the server.
2. **Conflict Prevention:** Trip reservation buffers (`reserved_start_at` to `reserved_end_at`) are calculated and validated by `DispatchService` using database GiST range locks.
3. **Status Transitions:** Trip and booking status state machines are validated on the backend. Frontends only request state transitions.
4. **Driver Cash Custody:** Transitioning trip status to `PAID` with cash payment automatically calculates `HELD_BY_DRIVER` custody balances in `FinanceService`.
5. **No Direct Third-Party Integration by Frontends:** The Customer Application never calls flight tracking APIs or direct database endpoints; all external integrations flow through validated Spring Boot services.

---

## 3. Frontend Independence & Isolation Model

Each client targets a distinct audience and operates independently:

```mermaid
flowchart LR
    subgraph OwnerDriver["Owner/Driver App"]
        OD1[Offline Local Cache]
        OD2[Active Trip GPS]
        OD3[Quick Booking 30s]
        OD4[Cash Handover]
    end

    subgraph WebAdmin["Management Web"]
        WA1[Booking Request Inbox]
        WA2[Dispatch Conflict Matrix]
        WA3[Fleet Maintenance]
        WA4[BI Explorer & Profitability]
    end

    subgraph Customer["Customer App"]
        CA1[Customer Profile]
        CA2[Booking Request Form]
        CA3[Trip Status Tracking]
        CA4[Push Notifications]
    end

    OwnerDriver -.->|Zero Runtime Dependency| Customer
    WebAdmin -.->|Zero Runtime Dependency| Customer
```

- **Independent Versioning:** The backend maintains backward compatibility with older mobile versions.
- **Fail-Safe Operation:** If the Customer App is offline, crashed, or unreleased, the Owner/Driver mobile app and Web Admin retain 100% operational capability for manual booking creation, dispatch, and settlement.

---

## 4. Backend Module Boundaries

| Module | Core Responsibility | Key Services & Entities |
|---|---|---|
| `auth` | User accounts, credentials, JWT encoding/decoding, token refresh. | `JwtService`, `AppUser`, `UserFcmDevice` |
| `customer` | Customer business profiles, passenger addresses, notes, account linking. | `CustomerService`, `Customer`, `CustomerAddress`, `CustomerNote` |
| `booking` | Booking creation, booking templates, fare audits, customer requests. | `BookingService`, `BookingRequestService`, `Booking`, `BookingRequest` |
| `dispatch` | Driver and vehicle reservation windows, schedule conflict checks. | `DispatchService`, `DispatchConflictDetector` |
| `pricing` | 5-tier deterministic tariff waterfall, corporate contracts. | `PricingEngineService`, `RoutePricingRule`, `CustomerPricingAgreement` |
| `trip` | Operational legs, active GPS logs, inspections, lost & found, SOS. | `TripService`, `Trip`, `TripGpsPoint`, `VehicleInspection` |
| `finance` | Money management, driver cash custody, vehicle expenses, cost formulas. | `FinanceService`, `CostEngineService`, `TripPayment`, `CashHandover` |
| `notification`| Push triggers, scheduled reminders, FCM HTTP v1 dispatch. | `NotificationService`, `FirebaseHttpV1PushGateway`, `Notification` |
| `flighttracking`| Flight schedule monitoring, token encryption, arrival delay notifications. | `FlightAwareCredentialService`, `FlightAwarePollingService` |
| `sync` | Offline mutation queues, client mutation deduplication, conflict staging. | `SyncService`, `SyncMutationsLog`, `SyncConflictRecord` |

---

## 5. Security & Access Boundaries

1. **Owner (`ROLE_OWNER`):** Unrestricted access across all operational, financial, reporting, and administrative endpoints.
2. **Driver (`ROLE_DRIVER`):** Access restricted strictly to assigned trips, active GPS reporting, vehicle inspection, payment receipt entry, and read-only customer operational notes.
3. **Customer (`ROLE_CUSTOMER`):** Access restricted strictly to own profile, own booking requests, and confirmed bookings originating from their account. Internal operational fields (driver commission, trip margin, vehicle maintenance, internal notes) are filtered out of all customer DTOs.

