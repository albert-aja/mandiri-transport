-- ============================================================================
-- V5: Multi-Platform Customer Mobile App & Booking Request Inbox Expansion
-- Compatible with Supabase PostgreSQL 16+ and H2 (PostgreSQL Mode)
-- ============================================================================

-- 1. Customer Authentication Accounts (Separated from Business Profile 'customers')
CREATE TABLE customer_accounts (
    id                  VARCHAR(36) PRIMARY KEY,
    customer_id         VARCHAR(36) REFERENCES customers(id), -- linked business profile (optional)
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

CREATE INDEX idx_customer_accounts_customer ON customer_accounts(customer_id);
CREATE INDEX idx_customer_accounts_phone ON customer_accounts(phone);
CREATE INDEX idx_customer_accounts_email ON customer_accounts(email);

-- 2. Customer Frequent Passengers (Family, Colleagues)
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

-- 3. Customer Inbound Booking Requests (Awaiting Owner Review)
CREATE TABLE booking_requests (
    id                      VARCHAR(36) PRIMARY KEY,
    request_code            VARCHAR(30) NOT NULL UNIQUE, -- REQ-YYYYMMDD-XXXX
    customer_id             VARCHAR(36) REFERENCES customers(id),
    customer_account_id     VARCHAR(36) REFERENCES customer_accounts(id),
    contact_name            VARCHAR(150) NOT NULL,
    contact_phone           VARCHAR(40) NOT NULL,
    trip_type               VARCHAR(40) NOT NULL, -- AIRPORT_PICKUP, AIRPORT_DROPOFF, LOCAL, INTERCITY, HOURLY_CHARTER, FULL_DAY_CHARTER, ROUND_TRIP, MULTI_STOP_CHARTER, CUSTOM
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

-- 4. Additive Alterations to Existing Tables
ALTER TABLE bookings ADD COLUMN request_id VARCHAR(36) REFERENCES booking_requests(id);
ALTER TABLE bookings ADD COLUMN customer_account_id VARCHAR(36) REFERENCES customer_accounts(id);

ALTER TABLE notifications ADD COLUMN recipient_customer_account_id VARCHAR(36) REFERENCES customer_accounts(id);
CREATE INDEX idx_notifications_cust_acct ON notifications(recipient_customer_account_id);

-- 5. Seed Initial Test Customer Account (Ibu Ratna Kusuma - Linked)
INSERT INTO customer_accounts (
    id, customer_id, email, phone, password_hash, full_name, is_verified, is_active
) VALUES (
    'cacc-ratna-01',
    'cust-ratna',
    'ratna.kusuma@gmail.com',
    '+628116100101',
    '$2a$10$wW4fX3tQjU5Zf5N7JkR9uu0VbA1w8s9dE2fG3h4j5k6l7m8n9o0p.',
    'Ibu Ratna Kusuma',
    TRUE,
    TRUE
);

INSERT INTO customer_passengers (
    id, customer_account_id, name, phone, relationship, is_default
) VALUES (
    'cpass-ratna-01',
    'cacc-ratna-01',
    'Ibu Ratna Kusuma',
    '+628116100101',
    'SELF',
    TRUE
), (
    'cpass-ratna-02',
    'cacc-ratna-01',
    'Pak Budi Kusuma (Suami)',
    '+628116100199',
    'FAMILY',
    FALSE
);

