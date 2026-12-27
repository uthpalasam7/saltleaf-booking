package com.saltleaf.booking;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
class BookingApiTest {
    @Autowired MockMvc mvc;

    private ResultActions book(long roomId, int guests, int fromDay, int toDay) throws Exception {
        LocalDate today = LocalDate.now();
        String body = """
                {"roomId": %d, "guestName": "Test Guest", "guests": %d, "checkIn": "%s", "checkOut": "%s"}
                """.formatted(roomId, guests, today.plusDays(fromDay), today.plusDays(toDay));
        return mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body));
    }

    @Test
    void booksAFreeRoomAndWorksOutThePrice() throws Exception {
        book(1, 2, 20, 23).andExpect(status().isCreated()).andExpect(jsonPath("$.totalPrice").value(105.0));
    }

    @Test
    void refusesOverlappingDates() throws Exception {
        book(2, 1, 30, 35).andExpect(status().isCreated());
        book(2, 1, 32, 33).andExpect(status().isConflict());
    }

    @Test
    void allowsCheckInOnAnotherGuestsCheckOutDay() throws Exception {
        book(3, 2, 40, 42).andExpect(status().isCreated());
        book(3, 2, 42, 44).andExpect(status().isCreated());
    }

    @Test
    void refusesTooManyGuestsAndWrongDates() throws Exception {
        book(4, 3, 20, 21).andExpect(status().isBadRequest());
        book(4, 1, 25, 25).andExpect(status().isBadRequest());
    }

    @Test
    void saysWhichFieldIsMissing() throws Exception {
        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content("{\"guests\": 1}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.guestName").exists());
    }

    @Test
    void listsBookingsAndCancels() throws Exception {
        mvc.perform(get("/api/bookings")).andExpect(status().isOk()).andExpect(jsonPath("$[0].room.name").exists());
        mvc.perform(post("/api/bookings/1/cancel")).andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    void onlyOneOfManySimultaneousRequestsWins() throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(8);
        try {
            List<Callable<Integer>> tasks = IntStream.range(0, 8)
                    .<Callable<Integer>>mapToObj(i -> () -> book(4, 1, 60, 62).andReturn().getResponse().getStatus())
                    .toList();
            List<Integer> codes = new ArrayList<>();
            for (Future<Integer> f : pool.invokeAll(tasks)) codes.add(f.get());
            assertThat(codes).filteredOn(c -> c == 201).hasSize(1);
            assertThat(codes).filteredOn(c -> c == 409).hasSize(7);
        } finally {
            pool.shutdown();
        }
    }
}
