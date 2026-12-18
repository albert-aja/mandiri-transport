# Mandiri Transport — Centralized Notification Architecture Specification

## 1. Notification Event Pipeline

Mandiri Transport operates a centralized, asynchronous notification pipeline supporting all three frontends. Notifications are event-driven and strictly managed by backend services:

```mermaid
flowchart TD
    Event[Business Event Trigger<br/>Request Submitted / Booking Confirmed / Driver Assigned / Flight Delayed] --> Svc[NotificationService]

    Svc --> Recipient[Recipient Resolver<br/>Identifies Target Users: OWNER, DRIVER, CUSTOMER]

    Recipient --> DB[(Persist to Database<br/>notifications table)]

    Recipient --> FCMGateway[FirebaseHttpV1PushGateway<br/>Google OAuth2 RS256 Assertion Token]

    FCMGateway --> Devices{Query Active Devices<br/>user_fcm_devices table}

    Devices -->|OWNER Devices| PushOwner[Push to Owner Mobile & Web]
    Devices -->|DRIVER Devices| PushDriver[Push to Driver Mobile App]
    Devices -->|CUSTOMER Devices| PushCust[Push to Customer Mobile App]

    FCMGateway --> Result[Audit FCM Message ID & Delivery Status]
    Result --> DB
```

---

## 2. Notification Event Catalog

| Event Name | Trigger Condition | Target Audience | Priority | Channel / Sound |
|---|---|---|---|---|
| `BOOKING_REQUEST_SUBMITTED` | Customer submits ride request | `OWNER` | High | `mandiri_ops_high_importance` |
| `BOOKING_REQUEST_CONFIRMED` | Owner confirms request & fare | `CUSTOMER` | High | `mandiri_customer_updates` |
| `BOOKING_REQUEST_REJECTED` | Owner rejects request with reason | `CUSTOMER` | Normal | `mandiri_customer_updates` |
| `TRIP_ASSIGNED` | Driver assigned to trip leg | `DRIVER` | High | `mandiri_ops_high_importance` |
| `DRIVER_EN_ROUTE` | Driver taps "Berangkat" | `CUSTOMER` | Normal | `mandiri_customer_updates` |
| `DRIVER_ARRIVED` | Driver taps "Tiba di Lokasi" | `CUSTOMER` | High | `mandiri_customer_updates` |
| `PASSENGER_ONBOARD` | Driver taps "Penumpang Naik" | `CUSTOMER`, `OWNER` | Normal | Silent / Info |
| `TRIP_COMPLETED` | Driver completes destination | `CUSTOMER`, `OWNER` | Normal | Standard |
| `FLIGHT_DELAY_DETECTED` | Flight ETA postponed > 15 mins | `DRIVER`, `OWNER` | High | `mandiri_ops_high_importance` |
| `FLIGHT_ALMOST_ARRIVED_30M`| Flight touchdown within 30 mins | `DRIVER` | High | `mandiri_ops_high_importance` |
| `VEHICLE_TAX_EXPIRY` | STNK/KIR/Insurance < 30 days | `OWNER` | Normal | Reminder |
| `OUTSTANDING_CASH_HANDOVER`| Driver unhanded cash > 0 | `OWNER`, `DRIVER` | Normal | Reminder |

---

## 3. Flight Tracking & Delay Notifications

### 3.1 Strict Flight Notification Requirements:
1. **Target Recipient:** Flight arrival alerts and delay notifications are **strictly intended for the assigned Driver** (and dispatch copy to the Owner). The driver needs to know when to proceed to the Kualanamu arrival terminal staging lane.
2. **Almost-Arrived 30-Minute Countdown:** When an active flight is calculated to be 30 minutes before touchdown, an urgent high-importance notification is pushed to the driver:
   - *Title:* "Pesawat GA-190 Segera Mendarat (30 Menit)"
   - *Body:* "Tamu Anda (Ibu Ratna) diperkirakan tiba pukul 09:30 WIB di Terminal KNO. Silakan bersiap di jalur penjemputan."
3. **Schedule Delay Notice:** If the flight tracking engine detects a delay delta ($\ge 15\text{ minutes}$):
   - *Title:* "Perubahan Jadwal Pesawat: GA-190 Terlambat +25 Mnt"
   - *Body:* "Estimasi tiba baru: 09:55 WIB. Jadwal penjemputan disarankan menyesuaikan."
4. **Zero Frontend Polling of External Flight APIs:** Neither the Customer App nor the Driver App communicates directly with FlightAware or commercial aviation APIs. All polling occurs server-side via `FlightAwarePollingService` with encrypted token security.

---

## 4. Multi-Device Registration & Inactive Token Pruning

1. **Device Registry (`user_fcm_devices`):** Users can register multiple devices (e.g. Owner using both an Android office tablet and an iPhone). FCM pushes are sent to all active registered tokens for that user ID.
2. **Pruning Dead Tokens:** The gateway inspects HTTP error payloads from Google FCM HTTP v1. If `NOT_FOUND` or `UNREGISTERED` error codes are returned, the token is automatically marked `is_active = false` in `user_fcm_devices`, preventing redundant future push attempts.
3. **In-App Notification Fallback:** If the user has disabled push permissions or FCM credentials are unconfigured, all notifications are persisted to the `notifications` table, ensuring zero operational messages are lost.

