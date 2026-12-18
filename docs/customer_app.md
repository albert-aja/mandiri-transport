# Mandiri Transport — Customer Mobile Application Specification

## 1. Application Philosophy & Architecture

The **Customer Mobile Application** is a clean, dedicated **Flutter 3.44** mobile app specifically engineered for private transportation customers in Medan and North Sumatra.

> [!IMPORTANT]
> **Independent Application Boundary:**
> The Customer App is **not** a modified or skin-swapped version of the Owner/Driver operations app. It has its own dedicated navigation, customer-centric UX, state stores, and isolated API endpoints.

```mermaid
graph TD
    subgraph CustomerAppShell["Customer Mobile App Navigation (Bottom Bar)"]
        Tab1["1. Beranda (Home)<br/>Quick Request, Airport Transfer, Promos"]
        Tab2["2. Pesanan Saya (My Bookings)<br/>Active, Upcoming, History"]
        Tab3["3. Notifikasi (Notifications)<br/>Status Updates & Arrival Alerts"]
        Tab4["4. Profil (Profile)<br/>Personal Info, Family Passengers, Settings"]
    end
```

---

## 2. Core Functional Modules

### 2.1 Customer Authentication & Session Management
- **Registration Flow:** Customer enters Full Name, Phone Number, Email, and Password. Upon submission, the app stores a secure JWT via `flutter_secure_storage`.
- **Existing Customer Profile Matching:** If the phone number matches an existing customer in the Mandiri Transport database (e.g., recorded previously by the Owner), the app prompts for SMS/WhatsApp verification to link historical bookings safely.
- **Biometric / Quick Re-login:** Biometric unlock (Fingerprint / Face ID) supported for repeat sessions.

### 2.2 Home Screen & Booking Request Form
- **Quick Service Cards:**
  - **Kualanamu Airport Transfer (KNO):** Specialized form with auto-prompts for Flight Code (e.g., `GA-190`, `JT-210`), Terminal, and Luggage Bag count.
  - **Medan City & Intercity Ride:** Transfers to Berastagi, Tanjung Morawa, Kuala Tanjung, Lake Toba.
  - **Charter / Harian (Full-Day):** Hourly and multi-day charters for corporate or family groups.
- **Interactive Location Selection:**
  - Pickup and destination search with saved frequent addresses ("Rumah", "Kantor", "Bandara KNO").
  - Google Maps coordinate picker with reverse geocoding.
- **Vehicle Type Preference:** Selection chips for `MPV (Avanza/Xenia)`, `Comfort MPV (Innova Reborn)`, `Luxury SUV (Fortuner)`, or `Van (Hiace Commuter 14-Seat)`.
- **Transparent Booking Submission:**
  - Explains clearly: *"Tarif final akan dikonfirmasi oleh Owner Mandiri Transport sesuai rute dan ketersediaan armada."*
  - Shows estimated tariff range based on standard route pricing.
  - Generates instant booking request code (`REQ-YYYYMMDD-XXXX`).

### 2.3 My Bookings (`Pesanan Saya`)
Organized with distinct status tabs:
1. **Sedang Berjalan (Active & Upcoming):** Confirmed trips scheduled for today or en route. Features live driver progress indicator.
2. **Menunggu Konfirmasi (Pending):** Requests awaiting Owner approval. Displays a countdown and 1-tap WhatsApp chat button with dispatch.
3. **Riwayat (History):** Completed and cancelled bookings with downloadable summary receipts.

### 2.4 Booking Details Screen
Carefully scoped to maintain business confidentiality:
- **Exposed Customer Data:**
  - Booking code, Pickup time and location, Destination address.
  - Passenger count and luggage notes.
  - Agreed Transportation Fee (once confirmed by Owner).
  - Payment Status (`Belum Lunas`, `Lunas`).
  - Driver Information (Driver photo/avatar, Full Name, Contact phone with 1-tap WhatsApp button) — *shown only once assigned*.
  - Vehicle Information (Model name e.g. "Toyota Innova Reborn Hitam", License plate e.g. "BK 1234 MT") — *shown only once assigned*.
  - Live Trip Milestone (`Supir Sedang Menuju Lokasi`, `Supir Tiba di Titik Jemput`, `Dalam Perjalanan`).
- **Strictly Redacted Data:**
  - Customer app **never** sees driver commission, operating cost estimates, fuel expenses, internal dispatcher notes, or driver cash handover logs.

### 2.5 Customer Notifications & Push Alerts
Supported by Firebase Cloud Messaging (FCM HTTP v1):
- **Pesanan Diterima:** Instant acknowledgement that the request reached the dispatcher.
- **Pesanan Dikonfirmasi:** Notification with the confirmed agreed fare.
- **Supir Ditugaskan:** Details and phone number of the assigned driver.
- **Supir Telah Tiba:** Alert when the driver arrives at the customer's pickup address or KNO terminal lane.
- **Pembaruan Jadwal Pesawat:** Automated notice if the customer's flight has been delayed and pickup time adjusted.

---

## 3. Technology Stack & Packages

- **Framework:** Flutter 3.44 (Dart 3.12).
- **State Management:** Riverpod 3.5 (`NotifierProvider`).
- **Networking:** Dio with custom interceptors for automatic JWT renewal and network retry.
- **Local Storage:** `flutter_secure_storage` for credentials and `shared_preferences` for cached bookings.
- **UI System:** Material 3 with Mandiri Transport brand palette (Navy slate, Sky blue accent, Emerald success).

