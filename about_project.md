# Mandiri Transport — Internal Taxi Operations & Multi-Platform Management System

## 1. Project Overview & Multi-Platform Ecosystem

**Mandiri Transport** is an internal **Taxi Operations, Dispatch & Financial Accountability Management System** purpose-built for a family-owned transportation business in **Medan, Indonesia** handling Kualanamu International Airport (**KNO**) transfers, Medan city rides, intercity routes (**Berastagi, Pematang Siantar, Kuala Tanjung, Tanjung Morawa**), and hourly/full-day/multi-stop charters.

> **Strict Scope Boundary (Internal Operations & Money Management Only — Not a Banking or Public Ride-Hailing App):**
> - **Purely money & accountability management (not a banking app):** This application does **not** execute bank transfers, integrate payment gateways, hold e-wallet balances, or perform banking activities. All payment, cash custody, expense, and profitability modules strictly record operational financial transactions, physical cash accountability between Driver and Owner, and business cost calculations.
> - **Controlled dispatch (not public ride-hailing):** Zero public driver discovery, zero automated dispatch reassignments, and zero off-trip employee GPS surveillance. Every recommendation explains its deterministic reasoning while preserving final decision authority with the Owner/Dispatcher. Inbound customer booking requests are reviewed and confirmed directly by the Owner.

### Architecture & Technology Topology

| Platform / Component | Path | Technology Stack | Primary Users & Roles |
|---|---|---|---|
| **Shared Backend Monolith** | `backend/` | Java 21, Spring Boot 3.4, MyBatis-Plus 3.5, Flyway V1–V5 | Central REST API, Business Logic & Security |
| **Database & Infrastructure** | `supabase/` | Supabase PostgreSQL 16, GiST `tstzrange` buffer indexes | Unified business data store & partial indexes |
| **Operations Mobile App** | `mobile/` | Flutter 3.44, Dart 3.12, Riverpod, OfflineStore, FCM | Owner (full business control) & Driver (field trips) |
| **Management Web App** | `admin-web/` | React 18, TypeScript, Vite, Tailwind CSS, Axios | Owner / Dispatcher (desktop operations & inbox) |
| **Customer Mobile App** | `customer-mobile/` | Flutter 3.44, Dart 3.12, Riverpod, Material 3 Navy | Registered Passengers (booking requests & tracking) |

---

## 2. Implemented Features & Architecture (Detailed Explanation by Platform)

### 2.1 Shared Backend & Database Engine (`backend/` & `supabase/`)

#### 2.1.1 Normalized Relational Schema & Additive Expansion (`V1`–`V5` Migrations)
- **35-Table Normalized Schema:** Maintains strict structural separation between:
  - **Bookings & Requests:** `bookings`, `booking_requests`, `booking_templates`, `fare_override_audits`.
  - **Operational Trips:** `trips`, `trip_stops`, `trip_status_history`, `trip_gps_points`, `vehicle_inspections`, `lost_and_found_items`.
  - **Financial Accountability (Strictly Non-Banking):** `trip_payments`, `cash_handovers`, `cash_handover_items`, `trip_expenses`, `vehicle_expenses`, `cost_formula_versions`, `cost_formula_components`, `trip_cost_snapshots`, `trip_cost_snapshot_items`.
  - **Customer & Fleet Entities:** `customers`, `customer_accounts`, `customer_passengers`, `drivers`, `vehicles`, `routes`.
- **PostgreSQL GiST Buffer Indexing (`supabase/postgresql_optimizations.sql`):** Uses `btree_gist` partial indexes over `tstzrange(reserved_start_at, reserved_end_at, '[)')` separately on `driver_id` and `vehicle_id` for sub-5ms schedule conflict checks.
- **Additive Customer Expansion (`V5__customer_expansion.sql`):** Creates `customer_accounts` (auth credentials & FCM token), `customer_passengers` (saved family/colleagues), and `booking_requests` (inbound staging buffer) without altering existing table semantics or breaking legacy operational APIs.

#### 2.1.2 Authentication, Security & RBAC Matrix
- **Stateless Dual-Mode JWT Security:** Validates Supabase HS256 tokens in production and supports 1-tap local role switching (`/api/v1/auth/dev-login`) in development.
- **Strict Role-Based Access Control (RBAC):**
  - `ROLE_OWNER`: Full administrative access across all endpoints (bookings, dispatch, pricing, cash handover confirmation, cost formulas, and BI).
  - `ROLE_DRIVER`: Strictly scoped at SQL/service layers to trips assigned to their `driverId`. Can read shared customer notes without editing, update trip status, capture active GPS, log inspections, and record collected fares.
  - `ROLE_CUSTOMER`: Scoped to self-service endpoints (`/api/v1/customer/...`). Strictly forbidden from accessing operational financials, cash custody, cost formulas, or driver management endpoints.
- **Audit Logging (`AuditService`):** Immutably logs actor, role, entity, before/after states, fare overrides, and handover confirmations in `audit_logs`.

#### 2.1.3 Dispatch Engine & Buffered Reservation Conflict Algorithm
- **Buffered Window Computation (`DispatchService`):**
  $$\text{reserved\_start\_at} = \text{scheduled\_pickup\_at} - \text{prep\_buffer\_min}$$
  $$\text{reserved\_end\_at} = \text{scheduled\_pickup\_at} + \text{estimated\_duration\_min} + \text{arrival\_buffer\_min} + \text{reposition\_buffer\_min}$$
- **Independent Conflict Verification:** Separately verifies driver availability (leave windows, daily hours) and vehicle availability (maintenance schedules, active status). Returns HTTP `409 SCHEDULE_CONFLICT` with conflict details and ranked alternatives unless an Owner override reason is supplied.

#### 2.1.4 Multi-Model Pricing Waterfall & Immutable Fare Integrity
- **5-Tier Deterministic Waterfall (`PricingEngineService`):**
  1. Customer + Route Agreement.
  2. Customer General Agreement.
  3. Route Pricing Rule (standard route + vehicle + trip type).
  4. Standard Formula Calculation (distance-based or charter duration).
  5. Manual Negotiated Agreement.
- **Immutable Fare Snapshot:** Freezes both `suggested_fare` and `agreed_fare` onto `bookings`, logging overrides to `fare_override_audits` and stamping `agreed_fare_snapshot` onto `trips` so subsequent tariff revisions never alter historical revenue.

#### 2.1.5 Money Management Ledger & Driver Cash Custody Tracker (Strictly Non-Banking)
- **Operational Bookkeeping (`FinanceService`):** Records fare collections (`UNPAID`, `PARTIALLY_PAID`, `PAID`, `OVERPAID`, `REFUNDED`) across `CASH`, `BANK_TRANSFER`, and `OTHER` without third-party payment gateways.
- **Physical Cash Custody Tracking:**
  - Cash fares collected by drivers mark the trip financially `PAID` but place physical custody in `HELD_BY_DRIVER` (`driver_cash_held_amount`).
  - Owner-received transfers automatically mark `NO_DRIVER_CASH_DUE`.
  - Supports physical cash handover reconciliation (`cash_handovers` and `cash_handover_items`) with Owner confirmation (`HANDED_OVER_CONFIRMED`).

#### 2.1.6 Custom Operating Cost & Profitability AST Evaluation Engine
- **6 Calculation Modes (`CostEngineService` & `FormulaExpressionEvaluator`):** Evaluates `FIXED_PER_TRIP`, `PER_KM`, `PERCENT_OF_FARE`, `HOURLY_ALLOCATION`, `MONTHLY_ALLOCATION`, and mathematical expressions via a recursive-descent AST parser.
- **Double-Counting Reconciliation:** Enforces policies (`ACTUAL_EXPENSE_ONLY`, `ALLOCATED_ONLY`, `ACTUAL_OVERRIDES_ESTIMATE`) and locks immutable `trip_cost_snapshots` against the effective `cost_formula_version`.

#### 2.1.7 Live Firebase Cloud Messaging (FCM HTTP v1) Gateway
- **Native RS256 OAuth2 + HTTP v1 Gateway (`FirebaseHttpV1PushGateway.java`):** Generates PKCS#8 RSA JWT assertions for Google OAuth2 tokens, caching bearer credentials with auto-refresh.
- **Multi-Device Token Registry:** Stores active device tokens in `user_fcm_devices`, preventing shared-device notification leaks on logout and auto-deactivating stale tokens.
- **Background Operational Scanner:** Evaluates pickup reminders, expiring vehicle documents, maintenance milestones, and aged cash custody balances.

#### 2.1.8 FlightAware Research Module & Persistent AES-256-GCM Tokens
- **Lexer & Polling Client (`FlightAwareTokenService.java` & `FlightAwarePollingService.java`):** Safely extracts `trackpollGlobals` and queries `trackpoll.rvt` without cookies.
- **AES-256-GCM Encryption:** Stores credentials in `flight_tracking_credentials` encrypted with `AES/GCM/NoPadding` and SHA-256 fingerprints, separated from operational bookings.
- **4-Part Validation Matrix:** Enforces HTTP 200, valid tracking JSON, normalized carrier identity, and schedule/gate presence.

---

### 2.2 Operations Mobile Application (`mobile/` — Owner & Driver)

#### 2.2.1 Dual-Role Operational Shells
- **Owner Shell (`OwnerShell`):** Desktop-like business management on mobile with 5 main tabs: Beranda (Dashboard & Quick Booking), Jadwal (Dispatch & Conflict Simulator), Pelanggan (Customer Directory), Keuangan & Tarif (Cash Custody & Cost Formulas), and BI & Pengaturan (BI Explorer, Reminders, FCM Tester).
- **Driver Shell (`DriverShell`):** Road-focused interface displaying assigned trips, passenger contact cards, and field actions.

#### 2.2.2 30-Second Quick Booking Sheet & Templates
- **Ultra-Fast Booking Creation (`QuickBookingSheet`):** Minimal inputs (customer, route/addresses, pickup time, vehicle, fare) with Rupiah thousand-dot formatting and quick denomination chips.
- **Multi-Leg & Charter Support:** Automatically pairs outbound and return legs for round-trips with buffer allowances, multi-stop itineraries, and prefill-only templates.
- **Manual Owner Bypass:** Permanently available to the Owner to book walk-in or phone-in trips in 30 seconds without customer accounts or Customer App involvement.

#### 2.2.3 Road-Friendly Driver UX & KNO Passenger Name Signboard
- **Thumb-Zone Status Bar:** Single-tap progress (`ASSIGNED` -> `ACCEPTED` -> `ON_THE_WAY` -> `ARRIVED` -> `PASSENGER_ONBOARD` -> `COMPLETED`) with a **5-second Undo SnackBar** for accidental taps.
- **1-Tap KNO Arrival Signboard (`AirportSignboardScreen`):** Full-screen high-contrast passenger name signboard for greeting arriving passengers at Kualanamu terminal gates.
- **Read-Only Operational Notes:** Displays customer preferences (e.g., luggage size, cabin smoke-free) read-only to drivers.

#### 2.2.4 Privacy-Safe Active-Trip GPS Tracking & Inspections
- **Active-Only GPS Capture:** GPS starts only when the driver taps `ON_THE_WAY` and hard-stops upon `COMPLETED`. Displays staleness badges and reconciles Haversine distance with odometer.
- **Field Reporting:** 1-tap "Semua Aman" vehicle inspection, lost & found reporting, and 1-tap Emergency SOS WhatsApp alert.

#### 2.2.5 Today's Flight Schedule Highlight Section
- **Local WIB Scheduling:** Filters flights arriving today in Indonesia Western Time (`Asia/Jakarta`, UTC+7).
- **3-Column Timing Comparison:** Jadwal Resmi (Scheduled), Estimasi Kini (ETA), and Realisasi Tiba (Actual Touchdown).
- **Proactive Alerts:** Banners flights within 60 minutes of landing and displays delay deltas.
- **1-Tap KNO Pickup Lane Meetpoint WhatsApp Chips (`FlightHelper.resolveKnoPickupMeetpoint`):** Parses arrival terminal (`Terminal 1`/`Domestik` vs `Terminal 2`/`Internasional`, plus international origin codes like `KUL`/`SIN`/`PEN`) and gate metadata (e.g., `Gate 4` -> `Pintu 4 / Tiang B5`) to generate a 1-tap `ActionChip` on Today's Flight Cards, Flight Booking Detail sheets, and the WhatsApp Template Picker (`showWhatsappTemplatePickerSheet`) that opens a prefilled `wa.me` draft with exact KNO pickup curb instructions, flight number, driver name, and vehicle plate.

#### 2.2.6 Offline-First Architecture & Idempotent Sync
- **Local Persistence (`OfflineStore`):** Caches assigned trips, routes, customer contacts, and outbox mutations locally.
- **Idempotent Outbox Queue:** Assigns UUID `clientMutationId` to every offline action. Deduplicates on backend and stages conflicting trip updates without losing driver payments or expenses.

#### 2.2.7 Manual User-Controlled Dark/Light Theme & Bilingual System
- **Manual Theme System (`AppThemeMode`):** Defaults to high-contrast Light mode (`Tema Terang`), offering Opt-in Dark mode (`Tema Gelap`) and System Sync. Zero unexpected auto-switching.
- **Bilingual Localization (`AppStrings`):** Instant runtime switching between Bahasa Indonesia (`id`, default) and English (`en`) across all UI strings, badges, and sheets.

---

### 2.3 Management Web Application (`admin-web/` — Desktop Operations Center)

#### 2.3.1 Desktop Architecture & Application Shell (`App.tsx`)
- **Vite + React 18 + TypeScript + Tailwind CSS Monolith:** Built inside `admin-web/`, sharing backend contracts with bearer token interceptor and instant dev-login fallback.
- **Collapsible Desktop Sidebar & Top Bar:** Full navigation across 9 specialized operational views with live pending request badges and 1-tap Quick Booking trigger.

#### 2.3.2 9 Comprehensive Management Views
1. **Dashboard View (`DashboardView.tsx`):** Operational KPI cards (Today's Bookings, Pending Inbound Requests, Active Trips, Cash Custody Held), alert banners, and live fleet monitoring.
2. **Booking Request Inbox (`BookingRequestInboxView.tsx`):** Inbound customer requests portal with status filters, search, passenger/luggage breakdown, suggested fare review, 1-tap confirmation with driver/armada assignment, and rejection with reason.
3. **Booking Management View (`BookingManagementView.tsx`):** Complete operational bookings ledger with quick search, filter tabs, and the Owner 30-Second Quick Booking modal.
4. **Dispatch & Scheduling Matrix (`DispatchSchedulingView.tsx`):** 24-hour visual schedule timeline, driver & vehicle availability summary cards, and fast assignment modal with conflict override reason tracking.
5. **Customer Management Directory (`CustomerManagementView.tsx`):** Corporate and individual customer directory, contact numbers, direct WhatsApp `wa.me` links, preferred vehicle models, and Customer App account linking status.
6. **Fleet & Driver Operations (`FleetDriverView.tsx`):** Tabs for Driver roster (availability status, license expiry, daily driving hour limits) and Vehicle fleet (plate, model, capacity, odometer km, fuel type, maintenance readiness).
7. **Financial & Cash Custody Management (`FinancialManagementView.tsx` — Strictly Non-Banking):** Prominent non-banking banner, driver cash custody tracker (`driver_cash_held_amount`), physical cash handover confirmation action, and operating cost formula transparency matrix.
8. **Reports & Operational Analytics (`ReportsView.tsx`):** Trip volume metrics, on-time rates, fleet utilization, route popularity breakdown (KNO Airport vs Medan City vs Charter), top driver rankings, and export readiness.
9. **Flight Tracking & KNO Air Traffic (`FlightTrackingView.tsx`):** Wraps and embeds `FlightAwareResearchConsole` with Kualanamu hub air traffic data, arrival ETA auto-mapping, and credential inspection.

---

### 2.4 Customer Mobile Application (`customer-mobile/` — Passenger App)

#### 2.4.1 Client Architecture & Customer Theme
- **Dedicated Flutter 3.44 Client:** Independent passenger app in `customer-mobile/`, decoupled from internal operational workflows.
- **Material 3 Customer Palette (`CustomerAppTheme`):** Elegant Navy Blue (`#0F3057`), Cyan (`#00587A`), and clean high-contrast surfaces.
- **State & Storage:** Riverpod state flow, persistent auth session via `shared_preferences`, and REST communication via `CustomerApiClient`.

#### 2.4.2 Customer Authentication & Verification (`CustomerAuthScreen`)
- **Dual Tab Interface:** Instant switching between Masuk (Login) and Daftar Akun (Register).
- **Identity Fields:** Full name, phone number, optional email, and BCrypt-hashed password.
- **Automatic Business Linking:** Links phone number to existing business `customers` profile upon verification.

#### 2.4.3 Frictionless Booking Request Workflows (`CustomerHomeScreen`)
- **KNO Airport Transfer:** Airport pickup/dropoff, flight code (e.g. `GA-190`), date/time picker, passenger count, luggage count, vehicle preference (Avanza vs Innova Reborn), and instant fare estimation.
- **Medan City & Intercity Ride:** Point-to-point booking form with date/time pickers and route notes.
- **Full-Day Charter:** 12-hour vehicle + driver rental request with itinerary notes.

#### 2.4.4 My Bookings & Transparent Status Tracking (`CustomerMyBookingsScreen`)
- **Three Organized Tabs:**
  - *Menunggu Konfirmasi:* Pending requests awaiting Owner review.
  - *Pesanan Aktif:* Confirmed and ongoing trips with real-time status badges.
  - *Riwayat:* Completed trips and rejected requests with stated reasons.
- **Strict Data Masking:** Displays driver name, masked phone number, vehicle plate, and model once assigned. Zero internal business cost or margin data is exposed.

#### 2.4.5 Notifications & Profile Center (`CustomerNotificationsScreen` & `CustomerProfileScreen`)
- **In-App Notification Feed:** Displays confirmation alerts, driver arrival notices, and schedule updates.
- **Customer Profile:** Account information, verified customer badge, saved frequent passenger list, and 24-hour customer service contact links.

---

### 2.5 Multi-Platform Integration & Verification

#### 2.5.1 Centralized Backend Monolith Integration
- Unified Spring Boot backend connects all three frontends to a single Supabase PostgreSQL database:
  1. Operations Mobile App (`mobile/` for Owner & Driver).
  2. Management Web App (`admin-web/` for desktop dispatch).
  3. Customer Mobile App (`customer-mobile/` for passengers).

#### 2.5.2 Automated Independence Scenarios Verification
- **Scenario A (Customer App Offline):** Owner manual quick booking via `mobile/` or `admin-web/` creates operational `Booking` and `Trip` in under 30 seconds without customer account or app dependencies.
- **Scenario B (Walk-in Customer):** Booking created directly against business `customers` table with phone and cash payment, executing seamlessly without registering a customer account.
- **Scenario C (Customer Request Flow):** Customer registers via `customer-mobile`, submits airport transfer request -> appears in `admin-web` Booking Request Inbox -> Owner reviews and confirms with driver/armada assignment -> operational `Booking` and `Trip` created -> Customer tracks assigned driver and vehicle plate.
- **Scenario D (Request Rejection):** Customer submits request -> Owner rejects with reason -> Request marked `REJECTED`, customer notified with reason, zero operational trips created.
- **Scenario E (Backward Compatibility):** Existing Owner and Driver workflows, offline outbox idempotency, financial calculations, and 17 mobile test suites verified 100% passing with zero breaking changes.

#### 2.5.3 100% Test Suite Verification
- `backend/`: 25 integration tests passed (`CustomerExpansionIntegrationTest`, `DispatchConflictAndSmartOpsIntegrationTest`, `PricingAndBookingIntegrationTest`, `LiveFcmPushAndRemindersIntegrationTest`, `TripGpsRbacAndOfflineSyncIntegrationTest`).
- `customer-mobile/`: 5 unit & widget tests passed (`customer_app_test.dart`).
- `mobile/`: 17 unit & widget tests passed (`domain_and_offline_test.dart`, `widget_test.dart`).
- `admin-web/`: TypeScript compilation and production bundle build passed with 0 errors (`npm run build`).

---

## 3. Project Todo List & Future Recommendations

### 3.1 Customer Mobile Application (`customer-mobile`)
- [ ] **[Customer App UX] Customer Saved Frequent Drop-off & Pickup Pins:** Allow customers in `customer-mobile` to save favorite addresses (e.g., "Rumah", "Kantor", "Bandara KNO") for 1-tap booking request prefill.
- [ ] **[Customer App UX] In-App Ride Experience Rating & Review (Strictly Non-Banking):** Add a 5-star rating and feedback form upon trip completion in the Customer App to measure driver courtesy and vehicle cleanliness (informational only, no payment gateway).
- [ ] **[Customer App UX] Saved Family / Co-Passenger Quick Switcher:** Enable passengers to choose who is traveling from their saved passenger list during booking submission.

### 3.2 Management Web Application (`admin-web`)
- [ ] **[Management Web] Progressive Web App (PWA) Offline Manifest & Service Worker:** Add PWA manifest and service worker caching to `admin-web` so the Owner can install the management dashboard as a native desktop app on Windows/macOS.
- [ ] **[Management Web] Real-time WebSocket / SSE Live Inbox Push:** Replace polling in `admin-web` with Server-Sent Events (SSE) on `/api/v1/inbox/stream` so new customer booking requests pop up on the Owner's screen instantly with sound.
- [ ] **[Management Web] Visual Daily Schedule Timeline (Gantt Strip):** Add a compact horizontal hour-by-hour bar (`05:00–24:00 WIB`) visualizing driver and vehicle buffered blocks side-by-side above the list view.
- [ ] **[Management Web] CSV / Excel Bookkeeping Export:** Add 1-tap CSV export on the Reports & Finance views so the owner can archive monthly trip, expense, and cash-handover ledgers offline.

### 3.3 Operations Mobile Application (`mobile`)
- [ ] **[Driver Mobile UX] Ambient Sensor Light/Dark Auto-Toggle for Airport Signboard:** Auto-switch airport passenger signboard between high-contrast bright and dark mode based on device ambient light sensor when stepping out from bright terminal to dim parking areas.
- [ ] **[Localization UX] Bilingual WhatsApp Customer Message Templates (ID / EN):** Add a 1-tap language toggle switch inside the WhatsApp customer message picker to generate either Bahasa Indonesia ("Halo Bapak/Ibu...") or English ("Hello Mr/Ms...") dispatch messages for international flight arrivals.
- [ ] **[Localization UX] Regional Currency & Date Formatting (IDR vs International Notation):** Format monetary figures and timestamps using user's selected locale while strictly keeping Rupiah bookkeeping (`Rp 150.000` vs `IDR 150,000`).
- [ ] **[Accessibility] Spoken Audio Arrival Announcement for Driver Pickups (ID / EN TTS):** Optional voice chime announcing passenger pickup and flight arrival details when the driver is approaching KNO arrivals, respecting the selected language.
- [ ] **[UI/UX] Quick Contrast Booster / High-Legibility Mode for Harsh Sunlight:** Add an optional one-tap contrast multiplier for drivers viewing trip details under blinding North Sumatra tropical midday sun.
- [ ] **[UI/UX] AMOLED Pure-Black (OLED Battery Saver) Sub-Theme Option:** Add an ultra-low-power pure black (`#000000`) theme variant for drivers using AMOLED devices during extended overnight KNO airport waiting periods to maximize battery life without vehicle idling.
- [ ] **[UI/UX] Custom Font Scaling (Large & Extra-Large Typography) for Senior Drivers:** Add an in-app font size toggle so veteran drivers can comfortably read customer notes and pickup addresses without wearing reading glasses while parked.
- [ ] **[Security UX] Optional Local PIN Lock for Owner Financial & BI Tabs:** Allow the owner to set a quick 4-digit local PIN when handing an office tablet to an assistant dispatcher so booking/dispatch stays open while profitability margins stay private.

### 3.4 Backend, Dispatch & Flight Intelligence
- [ ] **[Dispatch Intelligence] Customer Flight Delay Auto-Sync Confirmation Dialog:** When FlightAware research module detects an arrival delay on an assigned flight, show a 1-tap "Perbarui Waktu Jemput (+X Menit)" prompt on Management Web and Owner Mobile app.
- [ ] **[Flight Integration] Licensed Commercial Flight Data Provider Adapter (`AeroApiProviderAdapter` / `AviationstackProviderAdapter`):** Implement a production-licensed `FlightTrackingProvider` adapter backed by an official commercial API agreement for automated KNO airport pickup delay alerts once the research phase concludes.
- [ ] **[Flight UX] Dispatcher KNO Arrival Delay Banner & Buffer Suggestion:** Surface validated flight arrival delay deltas on the Owner Dispatch tab as an optional recommendation to adjust driver pickup schedules (never mutating confirmed trip times automatically without dispatcher approval).
- [ ] **[Flight UX] Approaching KNO Arrival Audio Chime / Haptic Alert for Drivers:** Provide optional gentle haptic vibration / audible notification when an assigned flight is within 30 minutes of landing so drivers resting in the KNO vehicle staging area don't need to keep checking their screens.
- [ ] **[Flight UX] Custom KNO Gate-to-Curb Mapping Overrides:** Allow the Owner/Dispatcher to customize or override default KNO gate-to-curb (`Pintu` / `Tiang`) mappings in local settings when airport terminal traffic rules change.
- [ ] **[Notifications UX] Quiet Hours / Shift-Aware PushFilter for Drivers on Leave:** Suppress non-emergency operational push notifications automatically for drivers marked `ON_LEAVE` or during configurable rest hours while preserving emergency SOS alerts.
- [ ] **[Performance] Incremental Delta Sync (`updatedSince` Cursor) on `/api/v1/trips` & `/api/v1/notifications`:** Fetch only records modified after `lastSyncedAt` to minimize mobile data usage on weak intercity cellular connections (Berastagi / Kuala Tanjung corridors).

### 3.5 Operational Media & Documentation
- [ ] **[Storage & Media] Client-Side Receipt Photo Compression & Supabase Storage Direct Upload:** Compress camera photos of toll/fuel/service receipts on the device (`<= 300 KB` JPEG/WebP) before uploading to Supabase Storage to save mobile data and free-tier storage quota.
- [ ] **[UI/UX] Shareable Corporate Trip Summary Sheet (PDF / Image):** Generate a clean, printable/WhatsApp-shareable trip & invoice statement for corporate clients (e.g., PT Sawit Makmur monthly billing recap) — strictly informational bookkeeping, no payment gateway links.
