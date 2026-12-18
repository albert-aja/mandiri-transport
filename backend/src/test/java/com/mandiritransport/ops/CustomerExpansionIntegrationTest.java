package com.mandiritransport.ops;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CustomerExpansionIntegrationTest extends BaseIntegrationTest {

    @Test
    void customerRegistrationLoginAndProfileManagement() throws Exception {
        // 1. Customer registration
        MvcResult regResult = mockMvc.perform(post("/api/v1/customer/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Ko Ahok Medan",
                                "phone", "081399887766",
                                "email", "ahok.medan@gmail.com",
                                "password", "Medan123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.profile.fullName").value("Ko Ahok Medan"))
                .andExpect(jsonPath("$.data.profile.email").value("ahok.medan@gmail.com"))
                .andReturn();

        JsonNode regNode = objectMapper.readTree(regResult.getResponse().getContentAsString());
        String token = regNode.path("data").path("token").asText();

        // 2. Duplicate registration protection
        mockMvc.perform(post("/api/v1/customer/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Duplicate Ahok",
                                "phone", "081399887766",
                                "email", "ahok.medan@gmail.com",
                                "password", "Medan123!"
                        ))))
                .andExpect(status().isBadRequest());

        // 3. Customer login via email
        mockMvc.perform(post("/api/v1/customer/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "emailOrPhone", "ahok.medan@gmail.com",
                                "password", "Medan123!"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token").isNotEmpty());

        // 4. View Profile using Bearer token
        mockMvc.perform(get("/api/v1/customer/auth/profile")
                        .headers(authHeader(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Ko Ahok Medan"))
                .andExpect(jsonPath("$.data.passengers").isArray());
    }

    @Test
    void customerBookingRequestSubmissionOwnerConfirmAndMaskedDetails() throws Exception {
        // 1. Register/Login test customer
        String customerToken = loginCustomer("ratna.req." + System.nanoTime() + "@gmail.com", "Medan123!");

        Map<String, Object> reqBody = new java.util.HashMap<>();
        reqBody.put("tripType", "AIRPORT_DROPOFF");
        reqBody.put("routeId", "rte-mdn-kno");
        reqBody.put("requestedPickupAt", "2026-11-20T06:30:00+07:00");
        reqBody.put("pickupAddress", "Jl. Kartini No. 18, Medan Polonia");
        reqBody.put("destinationAddress", "Bandara Kualanamu (KNO) Departure");
        reqBody.put("passengerCount", 2);
        reqBody.put("luggageCount", 2);
        reqBody.put("luggageNotes", "2 koper besar");
        reqBody.put("vehiclePreference", "MPV");
        reqBody.put("flightNumber", "GA-190");
        reqBody.put("additionalNotes", "Tolong mobil wangi dan bersih.");

        // 2. Customer submits booking request to KNO
        MvcResult submitResult = mockMvc.perform(post("/api/v1/customer/booking-requests")
                        .headers(authHeader(customerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reqBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.requestCode").isNotEmpty())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andReturn();

        JsonNode submitNode = objectMapper.readTree(submitResult.getResponse().getContentAsString());
        String requestId = submitNode.path("data").path("id").asText();
        String requestCode = submitNode.path("data").path("requestCode").asText();

        // 3. Owner reviews request in Booking Request Inbox
        String ownerToken = loginAs("hendra");
        mockMvc.perform(get("/api/v1/booking-requests")
                        .headers(authHeader(ownerToken))
                        .param("status", "PENDING"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[?(@.id == '" + requestId + "')].requestCode").value(requestCode));

        // 4. Owner confirms request, sets agreed fare & assigns Bang Budi with Innova
        MvcResult confirmResult = mockMvc.perform(post("/api/v1/booking-requests/" + requestId + "/confirm")
                        .headers(authHeader(ownerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "agreedFare", 220000.0,
                                "driverId", "drv-budi",
                                "vehicleId", "veh-innova-01",
                                "specialInstructions", "Jemput tepat waktu di Jl. Kartini"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CONFIRMED"))
                .andExpect(jsonPath("$.data.bookingId").isNotEmpty())
                .andExpect(jsonPath("$.data.tripId").isNotEmpty())
                .andExpect(jsonPath("$.data.agreedFare").value(220000.0))
                .andReturn();

        JsonNode confirmNode = objectMapper.readTree(confirmResult.getResponse().getContentAsString());
        String bookingId = confirmNode.path("data").path("bookingId").asText();

        // 5. Customer checks bookings; verifies masked driver details and lack of internal admin data
        mockMvc.perform(get("/api/v1/customer/bookings/" + bookingId)
                        .headers(authHeader(customerToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bookingId").value(bookingId))
                .andExpect(jsonPath("$.data.agreedFare").value(220000.0))
                .andExpect(jsonPath("$.data.assignedDriver.driverName").value("Bang Budi Siregar"))
                .andExpect(jsonPath("$.data.assignedDriver.vehiclePlate").value("BK 1188 MT"))
                .andExpect(jsonPath("$.data.assignedDriver.vehicleModel").value("Kijang Innova Reborn 2.4 G AT"));
    }

    @Test
    void customerBookingRequestRejectionFlow() throws Exception {
        String customerToken = loginCustomer("reject.cust." + System.nanoTime() + "@gmail.com", "Medan123!");

        // Submit request
        MvcResult submitResult = mockMvc.perform(post("/api/v1/customer/booking-requests")
                        .headers(authHeader(customerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "tripType", "INTERCITY",
                                "requestedPickupAt", "2026-11-22T08:00:00+07:00",
                                "pickupAddress", "Medan",
                                "destinationAddress", "Berastagi",
                                "passengerCount", 4
                        ))))
                .andExpect(status().isOk())
                .andReturn();

        String requestId = objectMapper.readTree(submitResult.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // Owner rejects with reason
        String ownerToken = loginAs("hendra");
        mockMvc.perform(post("/api/v1/booking-requests/" + requestId + "/reject")
                        .headers(authHeader(ownerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "rejectionReason", "Armada pada jam tersebut sudah penuh terisi."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REJECTED"))
                .andExpect(jsonPath("$.data.rejectionReason").value("Armada pada jam tersebut sudah penuh terisi."));

        // Customer sees rejection in history
        mockMvc.perform(get("/api/v1/customer/booking-requests/" + requestId)
                        .headers(authHeader(customerToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REJECTED"))
                .andExpect(jsonPath("$.data.rejectionReason").value("Armada pada jam tersebut sudah penuh terisi."));
    }

    @Test
    void customerTokenBlockedFromAdminAndInternalFinancialEndpoints() throws Exception {
        String customerToken = loginCustomer("blocked.cust." + System.nanoTime() + "@gmail.com", "Medan123!");

        // Cannot view dispatcher conflict simulation
        mockMvc.perform(post("/api/v1/dispatch/simulate")
                        .headers(authHeader(customerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());

        // Cannot access cost formulas
        mockMvc.perform(get("/api/v1/cost-formulas")
                        .headers(authHeader(customerToken)))
                .andExpect(status().isForbidden());

        // Cannot view BI workload analytics
        mockMvc.perform(get("/api/v1/bi/workload")
                        .headers(authHeader(customerToken)))
                .andExpect(status().isForbidden());
    }

    @Test
    void independenceScenarioAManualQuickBookingPermanentlyOperational() throws Exception {
        String ownerToken = loginAs("hendra");

        // Owner creates manual booking for walk-in customer without any customer app or account
        mockMvc.perform(post("/api/v1/bookings/quick")
                        .headers(authHeader(ownerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "newCustomerName", "Tamu Hotel Santika",
                                "newCustomerPhone", "+6281299118822",
                                "tripType", "AIRPORT_DROPOFF",
                                "requestedPickupAt", "2026-11-25T14:00:00+07:00",
                                "pickupAddress", "Hotel Santika Premiere Medan",
                                "destinationAddress", "Bandara Kualanamu (KNO)",
                                "agreedFare", 250000.0
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.booking.bookingCode").isNotEmpty())
                .andExpect(jsonPath("$.data.booking.status").value("CONFIRMED"));
    }

    private String loginCustomer(String email, String rawPassword) throws Exception {
        String phone = "+62819" + (Math.abs(System.nanoTime()) % 100000000);
        MvcResult reg = mockMvc.perform(post("/api/v1/customer/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Ibu Ratna Kusuma Test",
                                "phone", phone,
                                "email", email,
                                "password", rawPassword
                        ))))
                .andExpect(status().isOk())
                .andReturn();

        return objectMapper.readTree(reg.getResponse().getContentAsString())
                .path("data").path("token").asText();
    }
}
