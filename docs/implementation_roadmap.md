# Mandiri Transport — Implementation Roadmap & Execution Strategy

## 1. Phased Milestone Strategy

To guarantee continuous availability of the operational Owner/Driver mobile application, development proceeds strictly through **6 sequential milestones**:

```mermaid
gantt
    title Mandiri Transport Multi-Platform Expansion Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Planning
    M1 Audit & Architecture Plan           :done,    m1, 2026-11-12, 1d
    section Phase 2: Backend Core
    M2 Backend Expansion & Migrations      :active,  m2, after m1, 3d
    section Phase 3: Web Command Center
    M3 Management Web (React + TS)         :         m3, after m2, 4d
    section Phase 4: Customer Client
    M4 Customer Mobile App (Flutter)       :         m4, after m2, 5d
    section Phase 5: Ecosystem Integration
    M5 Cross-Platform E2E Integration      :         m5, after m3, 3d
    section Phase 6: Release & Verification
    M6 Comprehensive Testing & Hardening   :         m6, after m5, 2d
```

---

## 2. Milestone Work Breakdown Structure

### Milestone 1 — Mandatory Audit & Technical Plan (Current)
- [x] Comprehensive code audit of `backend/`, `mobile/`, `admin-web/`, and `supabase/`.
- [x] Verification of existing test suites (20 backend tests, 17 mobile tests pass 100%).
- [x] Production of 12 core architecture and design specifications in `docs/`.
- [x] Update `about_project.md` with detailed project expansion analysis.

### Milestone 2 — Backend Foundation & Customer Requests
- [ ] **Flyway Migration `V5__customer_expansion.sql`:**
  - Add tables `customer_accounts`, `customer_passengers`, `booking_requests`.
  - Add additive columns to `bookings` (`booking_source`, `request_id`, `customer_account_id`) and `notifications`.
- [ ] **Customer Authentication & RBAC:**
  - Implement `CustomerAccount` entity, repository, and BCrypt service.
  - Implement `/api/v1/customer/auth/register` and `/api/v1/customer/auth/login`.
  - Expand `JwtService` and `JwtAuthenticationFilter` with `ROLE_CUSTOMER`.
- [ ] **Booking Request Service & Inbox:**
  - Implement `BookingRequestService` (submit, list, review, confirm, reject).
  - Implement `/api/v1/customer/booking-requests` for customer submissions.
  - Implement `/api/v1/booking-requests` for Owner Inbox review.
  - Atomic approval transaction connecting confirmed requests to existing `BookingService` and `TripService`.
- [ ] **Notification Triggers:**
  - Wire customer notification events (`BOOKING_REQUEST_CONFIRMED`, `TRIP_ASSIGNED`, etc.) into `NotificationService`.

### Milestone 3 — Management Web Expansion (`admin-web/`)
- [ ] **Project Setup & Scaffolding:**
  - Initialize Vite + React 19 + TypeScript + Tailwind CSS structure.
  - Setup React Router with layout shell, sidebar, topbar, and auth guard.
- [ ] **Dashboard (`/dashboard`):**
  - KPI summary cards (Total Bookings, Pending Requests, Active Trips, Daily Revenue).
  - Urgent reminder banners (KNO arrivals, cash handovers, doc expiries).
- [ ] **Booking Request Inbox (`/booking-requests`):**
  - Interactive table of pending customer requests with suggested fare cards.
  - Confirmation modal with fare adjustments and driver assignment.
  - Rejection modal with predefined reasons.
- [ ] **Dispatch & Scheduling (`/dispatch`):**
  - 24-hour visual schedule timeline with driver/vehicle buffer blocks.
  - Integrated conflict detection simulator.
- [ ] **Customer, Fleet & Finance Portals:**
  - Full CRUD for customers, notes, vehicles, and maintenance logs.
  - Driver cash custody reconciliation and handover confirmation.
- [ ] **Integrations:** Embed existing `FlightAwareResearchConsole.tsx`.

### Milestone 4 — Customer Mobile Application (`customer-mobile/`)
- [ ] **Flutter Project Initialization:**
  - Setup Flutter 3.44 project with Material 3 customer theme.
  - Configure Riverpod, Dio, and `flutter_secure_storage`.
- [ ] **Customer Authentication Flow:**
  - Login, Registration, OTP profile linking verification, and password recovery.
- [ ] **Ride Request Experience:**
  - Kualanamu Airport Transfer form (Flight number, terminal, luggage count).
  - Intercity and Medan city transfer forms with address search.
  - Fare estimation preview and request submission.
- [ ] **My Bookings & Details:**
  - Active trips, pending requests, and historical receipts.
  - Masked driver and vehicle assignment display.
- [ ] **Customer Push Notifications:**
  - Integrate FCM HTTP v1 background isolate and in-app alert banner.

### Milestone 5 — Ecosystem Integration & Synchronization
- [ ] Connect all three applications to shared local/staging backend services.
- [ ] Test end-to-end customer request submission -> Owner inbox review -> confirmation -> Driver assignment -> Driver execution.
- [ ] Verify live FCM push delivery across all three user personas.

### Milestone 6 — Testing, Verification & Backward Compatibility
- [ ] Execute Mandatory Independence Scenarios A through E.
- [ ] Unit & integration tests for new customer endpoints.
- [ ] Mobile regression tests on existing Owner/Driver app.
- [ ] Load and idempotency tests on booking request submissions.

