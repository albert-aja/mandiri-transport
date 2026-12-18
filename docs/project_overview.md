# Mandiri Transport — Project Overview & Multi-Platform Expansion

## 1. Executive Summary

**Mandiri Transport** is a specialized transportation management and financial accountability system founded in **Medan, North Sumatra, Indonesia**. The business provides scheduled private passenger transfers, primarily focusing on:
- **Kualanamu International Airport (KNO)** arrivals and drop-offs.
- **Medan Urban & Intercity Routes** (Medan, Berastagi, Tanjung Morawa, Kuala Tanjung, Lake Toba corridors).
- **Hourly, Full-Day, and Multi-Stop Charters** for corporate clients, business delegations, and family travel.

The system is strictly designed as an **internal transportation operations and money management system**, not a public ride-hailing aggregator or banking application:
- **Money Management Only (Not a Bank):** The platform records operational fares, driver cash collections, fuel/toll expenses, physical cash handovers, and vehicle maintenance costs. It does **not** process bank transfers, integrate payment gateways, hold digital wallet balances, or issue banking instruments.
- **Deterministic Dispatch Authority:** Final vehicle and driver assignments remain under the operational authority of the Owner/Dispatcher. Automated features provide conflict detection and workload recommendations rather than unmonitored robotic dispatch.

---

## 2. Expansion Scope & Objectives

Mandiri Transport is expanding from an internal mobile-first application into a **Multi-Platform Transportation Ecosystem** comprising three independent frontends backed by a shared Spring Boot modular monolith and a Supabase PostgreSQL database:

```mermaid
flowchart TD
    subgraph Frontends["Frontend Applications (Independently Deployable)"]
        ODApp["1. Operations Mobile App<br/>(Flutter: Owner & Driver)<br/>Existing Production App"]
        AdminWeb["2. Management Web Application<br/>(React + TypeScript + Vite)<br/>Expanded Business Dashboard"]
        CustApp["3. Customer Mobile App<br/>(Flutter)<br/>New Customer-Facing App"]
    end

    subgraph BackendGateway["Shared Backend Services (Java 21 + Spring Boot 3.4)"]
        AuthModule["Auth & RBAC Module<br/>(Owner, Driver, Customer)"]
        BookingEngine["Booking & Request Engine<br/>(Manual & Customer Apps)"]
        DispatchEngine["Dispatch & Conflict Engine<br/>(Reservation Windows)"]
        FinanceEngine["Finance & Cost Engine<br/>(Money Management)"]
        NotificationEngine["Notification Gateway<br/>(FCM HTTP v1 Live Push)"]
        FlightModule["Flight Tracking Engine<br/>(KNO Arrivals & Delays)"]
    end

    subgraph DataTier["Data & Infrastructure"]
        Postgres["Supabase PostgreSQL 16<br/>(Buffered GiST Indexes, Audit Logs)"]
        FCM["Firebase Cloud Messaging<br/>(HTTP v1 Multi-Device Delivery)"]
    end

    ODApp --> AuthModule
    ODApp --> BookingEngine
    ODApp --> DispatchEngine
    ODApp --> FinanceEngine
    ODApp --> NotificationEngine

    AdminWeb --> AuthModule
    AdminWeb --> BookingEngine
    AdminWeb --> DispatchEngine
    AdminWeb --> FinanceEngine
    AdminWeb --> NotificationEngine
    AdminWeb --> FlightModule

    CustApp --> AuthModule
    CustApp --> BookingEngine
    CustApp --> NotificationEngine

    AuthModule --> Postgres
    BookingEngine --> Postgres
    DispatchEngine --> Postgres
    FinanceEngine --> Postgres
    NotificationEngine --> Postgres
    NotificationEngine --> FCM
    FlightModule --> Postgres
```

### Primary Objectives:
1. **Preserve Existing Operations:** The existing mobile app for Owners and Drivers must remain fully functional with zero breaking changes or workflow disruptions.
2. **Expand Web Management System:** Expand the React + TypeScript web app into a desktop-optimized operations center for dispatching, booking approvals, fleet oversight, and financial reporting.
3. **Develop Customer Mobile App:** Build a modern, customer-oriented Flutter application for ride booking requests, status tracking, and flight information submission.
4. **Unified Operational Booking Lifecycle:** Customer-originated requests feed directly into the central Booking Request Inbox for Owner review, confirmation, and scheduling into the existing operational dispatch pipeline.
5. **Decoupled Frontend Deployment:** Each frontend application can be built, updated, or deployed without requiring simultaneous updates to the others.
6. **Zero Operational Dependency on Customer App:** The business can operate 100% manually using only the Owner/Driver mobile app and Management Web system.

---

## 3. Technology Stack Reference

| Component | Target Platform | Technology Stack | Key Libraries / Frameworks |
|---|---|---|---|
| **Owner / Driver App** | Android / iOS | Flutter 3.44 / Dart 3.12 | Riverpod 3.5, SharedPreferences offline store, FCM push, Geolocator |
| **Management Web** | Modern Web Browsers | React 19 + TypeScript | Tailwind CSS, Lucide React, Axios, React Router 7 |
| **Customer App** | Android / iOS | Flutter 3.44 / Dart 3.12 | Riverpod 3.5, Flutter Secure Storage, FCM push, Intl |
| **Backend Core** | Linux / Windows | Java 21, Spring Boot 3.4.3 | MyBatis-Plus 3.5.9, Spring Security 6, Nimbus JWT, Flyway |
| **Database** | Cloud Managed | Supabase PostgreSQL 16+ | GiST `tstzrange` buffer index, UUID keys, soft deletes |
| **Push Notifications** | Mobile & Web | FCM HTTP v1 Gateway | RS256 OAuth2 Google service token caching, Android channels |

---

## 4. Key Architectural Safeguards

- **No Online Payment Gateway in Initial Release:** In accordance with user rules, payments are handled physically or via manual direct bank transfer reconciliation. The system manages records, not funds.
- **Customer Privacy & Data Scoping:** Customer application tokens are strictly constrained. Customers can never access internal fleet costs, driver commissions, cash handover records, or other customers' booking details.
- **Graceful Offline Degradation:** If network connectivity drops or the Customer App backend is unreachable, Owner and Driver field operations continue without interruption via local caching and idempotent outbox queues.

