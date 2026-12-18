# Mandiri Transport — Testing & Migration Strategy

## 1. Testing Philosophy & Test Matrix

The multi-platform expansion enforces a rigorous test pyramid to ensure that adding customer-facing features never compromises core taxi dispatch operations:

```mermaid
pyramid
    title Test Verification Pyramid
    "Cross-Platform Workflow & Independence Scenarios (E2E)" : 15
    "API Authorization & Security RBAC Tests" : 25
    "Backend Integration & Spring Boot Tests" : 40
    "Unit Tests (Ast Parser, Pricing, Buffers, Formatters)" : 60
```

---

## 2. Mandatory Independence Scenarios

The five mandatory independence scenarios defined in the project specification must be explicitly verified and automated:

### Scenario A — Customer Application Completely Unavailable
- **Objective:** Prove the business can operate 100% without the Customer Mobile App.
- **Test Steps:**
  1. Shut down / disconnect the Customer Mobile App.
  2. Owner logs into Owner Mobile App or Management Web.
  3. Owner executes Quick Booking for customer "Ko Ahong" (`POST /api/v1/bookings/quick`).
  4. System generates `Booking` (status: `CONFIRMED`) and Leg 1 `Trip`.
  5. Owner assigns driver "Bang Budi" and vehicle "BK 1234 MT".
  6. Driver receives push notification, accepts trip, updates status to `ARRIVED` -> `PASSENGER_ONBOARD` -> `COMPLETED`.
  7. Driver records cash payment (`Rp 150.000`), updating driver cash custody.
  8. Owner confirms cash handover.
- **Expected Result:** 100% operational success. Zero dependencies on customer application or customer accounts.

### Scenario B — Customer Without an Account
- **Objective:** Verify manual bookings function for customers who have never downloaded or registered on the app.
- **Test Steps:**
  1. Owner enters phone number and name of a walk-in or phone customer.
  2. Booking is created and dispatched.
  3. Financial tracking and reporting record the transaction normally.
- **Expected Result:** No customer account registration prompt or blocker occurs.

### Scenario C — Customer Request Accepted
- **Objective:** Verify the complete customer-originated lifecycle.
- **Test Steps:**
  1. Customer registers via `POST /api/v1/customer/auth/register`.
  2. Customer submits request via `POST /api/v1/customer/booking-requests`.
  3. Owner receives real-time notification; request appears in Booking Request Inbox.
  4. Owner confirms request with fare via `POST /api/v1/booking-requests/{id}/confirm`.
  5. System creates operational `Booking` and `Trip` within an atomic transaction.
  6. Owner assigns driver; customer receives driver assignment push alert.
  7. Driver executes trip; customer receives status milestone alerts.
- **Expected Result:** Request status transitions to `CONFIRMED`. Customer sees completed trip in history.

### Scenario D — Customer Request Rejected
- **Objective:** Verify safe request rejection without orphan operational trips.
- **Test Steps:**
  1. Customer submits booking request.
  2. Owner rejects request via `POST /api/v1/booking-requests/{id}/reject` with reason "Armada Penuh".
  3. System updates `booking_requests.status = 'REJECTED'`.
  4. Customer receives rejection notification with reason.
- **Expected Result:** No `Booking` or `Trip` records are created in operational tables. Request history remains auditable.

### Scenario E — Application Version Backward Compatibility
- **Objective:** Verify older existing Owner/Driver mobile releases continue operating against the updated backend.
- **Test Steps:**
  1. Run legacy mobile client payload against expanded backend endpoints.
  2. Verify JSON response schemas retain all legacy field contracts.
- **Expected Result:** Zero breaking changes or serialization failures.

---

## 3. Database Migration Testing Procedure

1. **Clean Slate Initialization:** Run Flyway migrations `V1` -> `V2` -> `V3` -> `V4` -> `V5` on an empty PostgreSQL instance. Verify successful completion in under 2 seconds.
2. **Incremental Upgrade Test:** Spin up a database pre-populated with `V1`–`V4` production Medan data, apply `V5`, and verify:
   - All existing 4 Medan drivers and 4 vehicles retain active status.
   - All historical bookings and trips retain unchanged `agreed_fare_snapshot` values.
   - GiST partial indexes on reservation windows continue functioning without lock escalation.
3. **Rollback Verification:** Execute rollback scripts in a staging sandbox and verify zero data corruption.

