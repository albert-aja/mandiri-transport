# Mandiri Transport — Database Expansion Specification

## 1. Migration Philosophy & Safety Principles

1. **Strictly Additive Migrations:** All schema expansions must be forward-compatible and non-destructive. No existing tables, columns, or constraints are dropped.
2. **Preserve Existing Records:** Existing bookings, customers, drivers, and financial records must remain completely valid without requiring data transformations.
3. **Dual Identity Architecture:** Separate the business customer profile (`customers`) from the authentication account (`customer_accounts`). A customer can exist in the business database without an app account.
4. **Idempotent Execution:** All DDL and seed scripts must run cleanly via Flyway on both Supabase PostgreSQL 16+ and H2 (PostgreSQL compatibility mode).

---

## 2. Proposed Relational Schema Expansion (`V5__customer_expansion.sql`)

```mermaid
erDiagram
    customers ||--o| customer_accounts : authenticates
    customer_accounts ||--o{ customer_passengers : saves
    customers ||--o{ booking_requests : submits
    customer_accounts ||--o{ booking_requests : created_by
    booking_requests ||--o| bookings : confirms_into
    bookings ||--o{ trips : generates

    customer_accounts {
        string id PK
        string customer_id FK "nullable for new self-registered"
        string email UK
        string phone UK
        string password_hash
        string full_name
        boolean is_verified
        boolean is_active
        timestamp created_at
    }

    booking_requests {
        string id PK
        string request_code UK "REQ-YYYYMMDD-XXXX"
        string customer_id FK
        string customer_account_id FK
        string contact_name
        string contact_phone
        string trip_type
        string route_id FK
        timestamp requested_pickup_at
        timestamp return_pickup_at
        text pickup_address
        numeric pickup_lat
        numeric pickup_lng
        text destination_address
        numeric destination_lat
        numeric destination_lng
        int passenger_count
        int luggage_count
        text luggage_notes
        string vehicle_preference
        string flight_number
        text additional_notes
        numeric estimated_fare
        string status "PENDING, CONFIRMED, REJECTED, CANCELLED"
        string reviewed_by FK
        timestamp reviewed_at
        text rejection_reason
        string resulting_booking_id FK
        timestamp created_at
    }
```

---

## 3. Detailed DDL Specifications

### 3.1 Customer Authentication Accounts (`customer_accounts`)
Stores login credentials and session profiles for users of the Customer Mobile Application:

```sql
CREATE TABLE customer_accounts (
    id                  VARCHAR(36) PRIMARY KEY,
    customer_id         VARCHAR(36) REFERENCES customers(id), -- linked business profile
    email               VARCHAR(120) NOT NULL UNIQUE,
    phone               VARCHAR(40) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    full_name           VARCHAR(150) NOT NULL,
    is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
    verification_token  VARCHAR(100),
    fcm_token           VARCHAR(512),
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at          TIMESTAMP WITH TIME ZONE,
    version             BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_customer_accounts_customer_id ON customer_accounts(customer_id);
CREATE INDEX idx_customer_accounts_phone ON customer_accounts(phone);
CREATE INDEX idx_customer_accounts_email ON customer_accounts(email);
```

### 3.2 Customer Frequent Passengers (`customer_passengers`)
Enables customers to store family members or colleagues for quick booking prefill:

```sql
CREATE TABLE customer_passengers (
    id                  VARCHAR(36) PRIMARY KEY,
    customer_account_id VARCHAR(36) NOT NULL REFERENCES customer_accounts(id),
    name                VARCHAR(150) NOT NULL,
    phone               VARCHAR(40),
    relationship        VARCHAR(60), -- FAMILY, COLLEAGUE, VIP
    notes               TEXT,
    is_default          BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at          TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_cust_pass_account ON customer_passengers(customer_account_id);
```

### 3.3 Customer Booking Requests (`booking_requests`)
Captures inbound booking requests submitted by customers awaiting Owner review:

```sql
CREATE TABLE booking_requests (
    id                      VARCHAR(36) PRIMARY KEY,
    request_code            VARCHAR(30) NOT NULL UNIQUE, -- REQ-20261112-0001
    customer_id             VARCHAR(36) REFERENCES customers(id),
    customer_account_id     VARCHAR(36) REFERENCES customer_accounts(id),
    contact_name            VARCHAR(150) NOT NULL,
    contact_phone           VARCHAR(40) NOT NULL,
    trip_type               VARCHAR(40) NOT NULL, -- AIRPORT_PICKUP, AIRPORT_DROPOFF, LOCAL, INTERCITY, etc.
    route_id                VARCHAR(36) REFERENCES routes(id),
    requested_pickup_at     TIMESTAMP WITH TIME ZONE NOT NULL,
    return_pickup_at        TIMESTAMP WITH TIME ZONE,
    charter_hours           INTEGER,
    pickup_address          TEXT NOT NULL,
    pickup_lat              NUMERIC(10, 7),
    pickup_lng              NUMERIC(10, 7),
    destination_address     TEXT NOT NULL,
    destination_lat         NUMERIC(10, 7),
    destination_lng         NUMERIC(10, 7),
    passenger_count         INTEGER NOT NULL DEFAULT 1,
    luggage_count           INTEGER NOT NULL DEFAULT 0,
    luggage_notes           TEXT,
    vehicle_preference      VARCHAR(40), -- MPV, SUV, SEDAN, HIACE_VAN
    flight_number           VARCHAR(40),
    flight_scheduled_at     TIMESTAMP WITH TIME ZONE,
    additional_notes        TEXT,
    estimated_fare          NUMERIC(15, 2), -- Calculated by backend pricing engine
    agreed_fare             NUMERIC(15, 2), -- Set by owner upon confirmation
    status                  VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, CONFIRMED, REJECTED, CANCELLED
    reviewed_by             VARCHAR(36) REFERENCES app_users(id),
    reviewed_at             TIMESTAMP WITH TIME ZONE,
    rejection_reason        TEXT,
    resulting_booking_id    VARCHAR(36) REFERENCES bookings(id),
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at              TIMESTAMP WITH TIME ZONE,
    version                 BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_booking_req_status ON booking_requests(status);
CREATE INDEX idx_booking_req_account ON booking_requests(customer_account_id);
CREATE INDEX idx_booking_req_customer ON booking_requests(customer_id);
CREATE INDEX idx_booking_req_pickup ON booking_requests(requested_pickup_at);
```

### 3.4 Additions to Existing Tables (`bookings` & `notifications`)
Additive audit columns for existing tables:

```sql
-- Link confirmed bookings to original request
ALTER TABLE bookings ADD COLUMN booking_source VARCHAR(40) DEFAULT 'MANUAL'; -- MANUAL, CUSTOMER_APP, WHATSAPP, etc.
ALTER TABLE bookings ADD COLUMN request_id VARCHAR(36) REFERENCES booking_requests(id);
ALTER TABLE bookings ADD COLUMN customer_account_id VARCHAR(36) REFERENCES customer_accounts(id);

-- Support customer recipients in notification ledger
ALTER TABLE notifications ADD COLUMN recipient_customer_account_id VARCHAR(36) REFERENCES customer_accounts(id);
CREATE INDEX idx_notifications_cust_acct ON notifications(recipient_customer_account_id);
```

---

## 4. Account Linking & Anti-Duplicate Mechanism

1. **Unlinked Self-Registration:** When a new user registers on the Customer App, a `customer_accounts` record is created. The system queries `customers` by normalized phone number (`+62` / `08...`).
2. **Safe Verification Before Linking:** If an existing business `customers` record matches the phone, the system generates a secure 6-digit SMS/WhatsApp verification code. Only after successful token confirmation is `customer_accounts.customer_id` populated.
3. **No Unverified Association:** Never link accounts purely on unverified inputs. Unlinked accounts automatically create a new linked `customers` profile upon their first confirmed booking.

---

## 5. Rollback Procedures

If migration `V5` needs to be reverted in staging or testing:
```sql
ALTER TABLE notifications DROP COLUMN IF EXISTS recipient_customer_account_id;
ALTER TABLE bookings DROP COLUMN IF EXISTS customer_account_id;
ALTER TABLE bookings DROP COLUMN IF EXISTS request_id;
DROP TABLE IF EXISTS booking_requests CASCADE;
DROP TABLE IF EXISTS customer_passengers CASCADE;
DROP TABLE IF EXISTS customer_accounts CASCADE;
```
Existing production tables (`bookings`, `trips`, `customers`, `drivers`, `finances`) remain unaffected.

