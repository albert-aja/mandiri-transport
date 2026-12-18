# Mandiri Transport — API Specification & Expansion Contracts

## 1. API Architecture & Routing Conventions

The backend preserves all existing operational routes (`/api/v1/...`) while introducing dedicated, secure customer routes (`/api/v1/customer/...`).

```mermaid
graph LR
    subgraph ClientRequests["Client Requests"]
        Req1["Existing Owner/Driver App"]
        Req2["Management Web App"]
        Req3["Customer Mobile App"]
    end

    subgraph RouteGroups["API Route Groups"]
        G1["Existing Operations API<br/>(/api/v1/trips, /bookings, /dispatch, /finance)"]
        G2["Admin / Dispatch API<br/>(/api/v1/booking-requests, /bi, /notifications)"]
        G3["Customer Portal API<br/>(/api/v1/customer/auth, /booking-requests, /bookings)"]
    end

    Req1 --> G1
    Req2 --> G1
    Req2 --> G2
    Req3 --> G3
```

---

## 2. Customer Application API Endpoints

### 2.1 Customer Authentication
#### `POST /api/v1/customer/auth/register`
Creates a new customer account.
- **Request Body:**
  ```json
  {
    "fullName": "Ibu Ratna Siregar",
    "phone": "081260112233",
    "email": "ratna.siregar@gmail.com",
    "password": "SecurePassword123!"
  }
  ```
- **Response (HTTP 201):**
  ```json
  {
    "success": true,
    "code": "CREATED",
    "message": "Pendaftaran berhasil.",
    "data": {
      "token": "eyJhbGciOiJIUzI1Ni...",
      "customer": {
        "id": "cust-acc-uuid-1",
        "fullName": "Ibu Ratna Siregar",
        "phone": "081260112233",
        "email": "ratna.siregar@gmail.com",
        "isLinkedToBusinessProfile": true
      }
    }
  }
  ```

#### `POST /api/v1/customer/auth/login`
Authenticates a customer and returns a scoped JWT.
- **Request Body:**
  ```json
  {
    "emailOrPhone": "ratna.siregar@gmail.com",
    "password": "SecurePassword123!"
  }
  ```
- **Response (HTTP 200):** Same structure as registration response.

### 2.2 Customer Booking Requests
#### `POST /api/v1/customer/booking-requests`
Submits a transportation request for Owner review.
- **Headers:** `X-Idempotency-Key: <UUID>`
- **Request Body:**
  ```json
  {
    "tripType": "AIRPORT_DROPOFF",
    "routeId": "rte-mdn-kno",
    "requestedPickupAt": "2026-11-15T06:30:00+07:00",
    "pickupAddress": "Jl. Putri Hijau No. 10, Medan Barat",
    "pickupLat": 3.5952,
    "pickupLng": 98.6780,
    "destinationAddress": "Kualanamu International Airport (KNO) Departure Terminal",
    "destinationLat": 3.6422,
    "destinationLng": 98.8852,
    "passengerCount": 2,
    "luggageCount": 3,
    "luggageNotes": "2 koper besar, 1 tas jinjing",
    "vehiclePreference": "MPV",
    "flightNumber": "GA-190",
    "flightScheduledAt": "2026-11-15T09:30:00+07:00",
    "additionalNotes": "Tolong supir yang ramah dan kabin bersih bebas rokok."
  }
  ```
- **Response (HTTP 201):**
  ```json
  {
    "success": true,
    "code": "OK",
    "data": {
      "id": "req-uuid-001",
      "requestCode": "REQ-20261115-0001",
      "status": "PENDING",
      "estimatedFare": 175000.00,
      "requestedPickupAt": "2026-11-15T06:30:00+07:00",
      "createdAt": "2026-11-12T19:30:00+07:00"
    }
  }
  ```

#### `GET /api/v1/customer/booking-requests`
Lists booking requests submitted by the authenticated customer.
- **Query Params:** `status=PENDING,CONFIRMED,REJECTED`

#### `GET /api/v1/customer/bookings`
Lists confirmed and active operational bookings belonging to the customer.

#### `GET /api/v1/customer/bookings/{id}`
Returns customer-scoped trip status, vehicle details, driver name and phone. Sensitive operational data (fares override audit, profit formulas, internal notes) are strictly omitted.

---

## 3. Administrative Booking Request Inbox Endpoints

Secured with `@PreAuthorize("hasRole('OWNER')")`.

### 3.1 List Inbound Requests
#### `GET /api/v1/booking-requests`
- **Query Params:** `status=PENDING` (default), `dateFrom`, `dateTo`, `q`
- **Response (HTTP 200):**
  ```json
  {
    "success": true,
    "code": "OK",
    "data": [
      {
        "id": "req-uuid-001",
        "requestCode": "REQ-20261115-0001",
        "contactName": "Ibu Ratna Siregar",
        "contactPhone": "081260112233",
        "tripType": "AIRPORT_DROPOFF",
        "pickupAddress": "Jl. Putri Hijau No. 10, Medan Barat",
        "destinationAddress": "Bandara KNO",
        "requestedPickupAt": "2026-11-15T06:30:00+07:00",
        "passengerCount": 2,
        "vehiclePreference": "MPV",
        "flightNumber": "GA-190",
        "suggestedFare": 175000.00,
        "customerAgreementFare": 160000.00,
        "status": "PENDING",
        "createdAt": "2026-11-12T19:30:00+07:00"
      }
    ]
  }
  ```

### 3.2 Confirm Booking Request
#### `POST /api/v1/booking-requests/{id}/confirm`
Converts a pending customer request into an authoritative operational `Booking` and `Trip`.
- **Request Body:**
  ```json
  {
    "agreedFare": 160000.00,
    "overrideReason": "Diskon langganan Ibu Ratna",
    "driverId": "drv-budi-uuid",
    "vehicleId": "veh-innova-uuid",
    "specialInstructions": "Jemput di lobi depan hotel"
  }
  ```
- **Response (HTTP 200):**
  ```json
  {
    "success": true,
    "code": "OK",
    "message": "Pesanan pelanggan berhasil dikonfirmasi dan dijadwalkan.",
    "data": {
      "bookingId": "bk-uuid-999",
      "bookingCode": "BK-261115-001",
      "tripId": "trp-uuid-999",
      "tripCode": "TRP-261115-001",
      "agreedFare": 160000.00,
      "status": "CONFIRMED"
    }
  }
  ```

### 3.3 Reject Booking Request
#### `POST /api/v1/booking-requests/{id}/reject`
Rejects a customer request with a documented reason and sends an automatic notification.
- **Request Body:**
  ```json
  {
    "rejectionReason": "Armada pada jam tersebut sudah penuh terisi (full-booked)."
  }
  ```

---

## 4. Standard Response Envelope & Error Codes

Every endpoint adheres to the existing `ApiResponse<T>` envelope:
```json
{
  "success": false,
  "code": "SCHEDULE_CONFLICT",
  "message": "Bentrok jadwal pada supir Bang Budi antara 06:15 dan 08:30 WIB.",
  "data": {
    "conflictingTripCode": "TRP-261115-004",
    "suggestedAlternatives": ["drv-andi-uuid", "drv-dedi-uuid"]
  }
}
```
Common Error Codes:
- `UNAUTHORIZED`: Missing or invalid Bearer JWT.
- `FORBIDDEN`: Role violation (e.g. customer querying financial ledger).
- `SCHEDULE_CONFLICT`: Reservation buffer collision (HTTP 409).
- `ALREADY_REVIEWED`: Request was already confirmed or rejected.
- `IDEMPOTENT_REPLAY`: Returned identical cached response for duplicate `X-Idempotency-Key`.

