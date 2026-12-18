# Mandiri Transport — Management Web Application Specification

## 1. Overview & Architecture

The **Management Web Application** (`admin-web/`) serves as the central desktop command center for Mandiri Transport. Built with **React 19 + TypeScript**, **Vite**, and **Tailwind CSS**, it empowers the business owner and office dispatchers to monitor fleet movements, review customer booking requests, schedule drivers, track operating expenses, and inspect flight delays.

```mermaid
graph TD
    subgraph AdminWebStructure["admin-web / Application Layout"]
        Sidebar["Collapsible Sidebar Navigation"]
        Topbar["Top Navigation (Search, Alerts, User Profile, Quick Actions)"]
        MainContent["Main Content Area (React Router Outlet)"]
    end

    Sidebar --> D[Dashboard]
    Sidebar --> B[Booking Management]
    Sidebar --> I[Booking Request Inbox]
    Sidebar --> S[Dispatch & Scheduling]
    Sidebar --> C[Customer Management]
    Sidebar --> DR[Driver Management]
    Sidebar --> F[Fleet Management]
    Sidebar --> FIN[Financial Management]
    Sidebar --> R[Reports & BI Explorer]
    Sidebar --> FT[Integrations: Flight Tracking]
    Sidebar --> SET[Settings]
```

---

## 2. Menu Structure & Screen Specifications

### 2.1 Dashboard (`/dashboard`)
Provides an operational snapshot of today's activities:
- **Key Metric KPI Cards:** Total Bookings Today, Pending Customer Requests (badge with pulsing amber counter), Active Trips in Transit, Completed Trips, Available Drivers, Available Vehicles, Daily Operational Revenue.
- **Urgent Action Banners:** Outstanding cash handovers requiring owner confirmation, approaching KNO airport flight arrivals (< 60 minutes), expiring vehicle documents (STNK, KIR, Insurance).
- **Today's Operational Map / Schedule Strip:** Real-time Gantt timeline showing active driver blocks and KNO arrival pickups.

### 2.2 Booking Request Inbox (`/booking-requests`)
A dedicated review center for incoming customer ride requests:
- **Display Fields:** Request code (`REQ-...`), Customer name & contact, Pickup address & GPS pin, Destination address, Requested date/time, Passenger count & luggage notes, Vehicle type preference, Flight number (with auto-resolved carrier name and scheduled arrival time), Customer additional notes, Submission timestamp.
- **Backend-Suggested Fare Card:** Automatically calls `PricingEngineService` to show suggested standard tariff and historical customer agreements.
- **Review Actions:**
  - **Review & Confirm Modal:** Dispatcher can adjust the final agreed fare, add special driver instructions, and optionally assign driver/vehicle immediately.
  - **Reject Modal:** Reason selector ("Armada Penuh", "Di Luar Jangkauan Layanan", "Jadwal Terlalu Mepet", "Kustom") with customer notification message preview.
  - **1-Tap WhatsApp Contact:** Generates deep link `https://wa.me/62...` to discuss details with the customer.

### 2.3 Booking Management (`/bookings`)
Comprehensive management of all active, upcoming, and historical bookings:
- **List & Filter Grid:** Filter by status (`CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`), booking source (`CUSTOMER_APP`, `MANUAL`, `WHATSAPP`), date range, customer name, and driver.
- **Manual Quick Booking Drawer (30–60s):** Desktop-optimized fast booking creation identical in logic to the mobile quick booking sheet.
- **Multi-Leg Details View:** Displays Outbound Leg 1 and Return Leg 2, trip stops, fare audit trails, and driver assignment records.

### 2.4 Dispatch and Scheduling (`/dispatch`)
Centralized calendar and conflict detection console:
- **Daily & Weekly Gantt Timeline:** Visualizes 24-hour horizontal strips for each driver and vehicle, illustrating reserved buffer windows (`reserved_start_at` to `reserved_end_at`).
- **Interactive Conflict Simulator:** Evaluates candidate driver/vehicle combinations against leave windows, active trips, and maintenance downtime before dispatching.
- **Direct Assignment Modal:** Dispatches driver and vehicle with automatic FCM push notification sent to the assigned driver.

### 2.5 Customer Management (`/customers`)
- **Customer Profiles:** Directory of corporate and individual clients with total trips, lifetime revenue, and preferred vehicles.
- **Operational Notes Drawer:** Categorized notes (`PREFERENCE`, `OPERATIONAL`, `LUGGAGE`, `TIMING`) with driver visibility toggles.
- **Customer Account Association:** Manage linked Customer App accounts (`customer_accounts`), view verification status, and send profile link invitations.

### 2.6 Driver & Fleet Management (`/drivers`, `/fleet`)
- **Drivers:** Driver roster, license expiries, daily driving hour tracking, and leave schedule manager.
- **Vehicles:** Odometer readings, STNK/KIR/Insurance expiration countdowns, recurring maintenance schedules, and service log history.

### 2.7 Financial Management (`/finance`)
*Strictly operational money management (no banking features):*
- **Driver Cash Custody Reconciliation:** Tracks physical cash collected by drivers (`driver_cash_held_amount`), outstanding balances, and 1-tap Owner handover confirmations.
- **Trip Expenses & Fuel Receipts:** Fuel, toll, parking, and vehicle service expense ledger.
- **Cost Formula Versions:** Configuration of operating cost allocation rules (AST formulas, tire wear, depreciation per km).

### 2.8 Integrations & Flight Tracking (`/integrations/flight-tracking`)
Directly embeds the existing research console (`FlightAwareResearchConsole.tsx`):
- **Tab A:** Token Extraction & Script Scanner.
- **Tab B:** Live `trackpoll.rvt` Polling Tester.
- **Tab C:** Polling Response History & Recursive JSON Diff.
- **Tab D:** Encrypted Credential Management & 13-Requirement Validation Matrix.

---

## 3. UI/UX Design System

- **Desktop-Optimized Density:** Compact data tables with sticky headers, sorting, and keyboard navigation (`/` to search, `N` for new booking).
- **High-Contrast Typography:** Clean Inter / Plus Jakarta Sans fonts designed for high-stress dispatching environments.
- **Bilingual Support:** Shared terminology with the mobile app (Bahasa Indonesia by default, English toggle).

