# Mandiri Transport — Unified Booking Workflow Specification

## 1. Unified Operational Philosophy

Mandiri Transport operates a **single, unified operational dispatch pipeline**. Whether a booking is originated manually by the Owner (phone, walk-in, WhatsApp) or submitted through the Customer Mobile App, all scheduled trips are executed, assigned, tracked, and settled using the same core backend engine (`BookingService`, `DispatchService`, and `TripService`).

```mermaid
stateDiagram-v2
    [*] --> PENDING_REQUEST: Customer Submits Request (Customer App)
    [*] --> CONFIRMED_BOOKING: Owner Creates Quick Booking (Manual 30s)

    PENDING_REQUEST --> REJECTED: Owner Rejects (With Reason)
    PENDING_REQUEST --> CONFIRMED_BOOKING: Owner Confirms Request (Sets Fare)

    CONFIRMED_BOOKING --> ASSIGNED: Driver & Vehicle Dispatched
    ASSIGNED --> ON_THE_WAY: Driver Departs for Pickup
    ON_THE_WAY --> ARRIVED: Driver Arrived at Pickup Location
    ARRIVED --> PASSENGER_ONBOARD: Passenger Picked Up
    PASSENGER_ONBOARD --> COMPLETED: Trip Destination Reached

    CONFIRMED_BOOKING --> CANCELLED: Cancelled by Owner / Customer
    ASSIGNED --> CANCELLED: Cancelled Before Departure
```

---

## 2. Customer-Originated Booking Flow

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer (App)
    participant B as Backend API
    actor O as Owner (Web / Mobile)
    actor D as Driver (Mobile)

    C->>B: POST /api/v1/customer/booking-requests (Pickup, Dest, Time, Pax, Notes)
    Note over B: Backend validates inputs,<br/>estimates fare via PricingEngine,<br/>creates PENDING BookingRequest
    B->>O: Push Notification: "Pesanan Baru Masuk dari Ibu Ratna"
    B-->>C: HTTP 201: Request Created (REQ-20261112-0001, status: PENDING)

    O->>B: GET /api/v1/booking-requests (Reviews details in Inbox)
    alt Owner Rejects Request
        O->>B: POST /api/v1/booking-requests/{id}/reject (reason: "Armada penuh")
        B-->>C: Push Notification: "Mohon maaf, pesanan tidak dapat kami layani"
    else Owner Confirms Request
        O->>B: POST /api/v1/booking-requests/{id}/confirm (finalAgreedFare, notes)
        Note over B: In atomic transaction:<br/>1. Creates Booking (status: CONFIRMED)<br/>2. Creates Leg 1 Trip (status: UNASSIGNED)<br/>3. Marks BookingRequest CONFIRMED
        B-->>C: Push Notification: "Pesanan Dikonfirmasi! Tarif: Rp 175.000"

        O->>B: POST /api/v1/trips/{tripId}/assign (driverId, vehicleId)
        Note over B: Validates GiST reservation buffer
        B->>D: Push Notification: "Trip Baru Ditugaskan: KNO Airport"
        B-->>C: Push Notification: "Supir Ditugaskan: Bang Budi (Innova BK 1234 MT)"
    end

    D->>B: POST /api/v1/trips/{tripId}/status (ON_THE_WAY -> ARRIVED -> PASSENGER_ONBOARD -> COMPLETED)
    B-->>C: Push Notification on each milestone: "Supir telah tiba di titik jemput"
```

---

## 3. Manual Owner Booking Flow (Zero Disruption)

The existing manual booking workflow remains permanently available and untouched:
1. Owner opens `OwnerDashboardTab` or Management Web Booking interface.
2. Owner fills `quick_booking_sheet` (Customer name/phone, pickup, destination, time, agreed fare).
3. System calculates suggested fare via 5-tier pricing waterfall, but Owner retains override authority.
4. System immediately creates `Booking` (status: `CONFIRMED`) and Leg 1 `Trip` (status: `UNASSIGNED`).
5. **No approval step is required.** The booking immediately enters the dispatch queue.
6. A customer account is **never mandatory**. The customer can be an unlinked phone contact.

---

## 4. Status Mapping & Lifecycle Invariants

| Lifecycle State | `booking_requests.status` | `bookings.status` | `trips.status` | Customer View |
|---|---|---|---|---|
| **Submitted Request** | `PENDING` | *(None)* | *(None)* | "Menunggu Konfirmasi Owner" |
| **Request Rejected** | `REJECTED` | *(None)* | *(None)* | "Ditolak: [Alasan]" |
| **Confirmed & Unassigned** | `CONFIRMED` | `CONFIRMED` | `UNASSIGNED` | "Telah Dikonfirmasi • Mencari Supir" |
| **Driver Assigned** | `CONFIRMED` | `CONFIRMED` | `ASSIGNED` | "Supir Ditugaskan: [Nama Supir]" |
| **Driver En Route** | `CONFIRMED` | `IN_PROGRESS` | `ON_THE_WAY` | "Supir Sedang Menuju Titik Jemput" |
| **Driver Arrived** | `CONFIRMED` | `IN_PROGRESS` | `ARRIVED` | "Supir Telah Tiba di Lokasi" |
| **Trip In Progress** | `CONFIRMED` | `IN_PROGRESS` | `PASSENGER_ONBOARD` | "Dalam Perjalanan ke Tujuan" |
| **Trip Completed** | `CONFIRMED` | `COMPLETED` | `COMPLETED` | "Selesai • Terima Kasih" |
| **Cancelled** | `CANCELLED` | `CANCELLED` | `CANCELLED` | "Dibatalkan" |

### Orthogonal Payment Status:
Trip payment status (`UNPAID`, `PARTIALLY_PAID`, `PAID`, `OVERPAID`, `REFUNDED`) is tracked independently from trip operational status. A trip may be `COMPLETED` while remaining `UNPAID` (e.g. monthly corporate billing).

---

## 5. Duplicate Prevention & Transaction Rules

1. **Client Request Idempotency:** Submissions from the Customer App include an idempotency key header (`X-Idempotency-Key` UUID). Repeated submissions return the existing `booking_requests` record without creating duplicates.
2. **Atomic Approval Transaction:** The approval of a request executes within a Spring `@Transactional` boundary:
   - Locks the `booking_requests` row (`SELECT ... FOR UPDATE`).
   - Verifies the status is `PENDING`.
   - Creates the `Booking` entity.
   - Creates the `Trip` leg(s) with reservation buffers.
   - Updates `booking_requests.status = 'CONFIRMED'`.
   - Sends asynchronous FCM push notifications to the customer and owner.
3. **Double-Confirmation Guard:** If two dispatchers attempt to confirm the same request concurrently, the database row version check (`OptimisticLocking`) aborts the second attempt with HTTP 409 `ALREADY_REVIEWED`.

