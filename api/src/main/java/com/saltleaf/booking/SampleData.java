package com.saltleaf.booking;

import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Made-up rooms and guests, so the screens are not empty. */
@Configuration
public class SampleData {
    @Bean
    CommandLineRunner loadSampleData(RoomRepository rooms, BookingRepository bookings) {
        return args -> {
            Room garden = rooms.save(new Room("Garden Room", 2, new BigDecimal("35.00")));
            Room sea = rooms.save(new Room("Sea View Room", 2, new BigDecimal("55.00")));
            Room family = rooms.save(new Room("Family Suite", 4, new BigDecimal("80.00")));
            Room single = rooms.save(new Room("Single Room", 1, new BigDecimal("22.00")));

            // Stays are counted in days from today, so the demo always looks current.
            LocalDate today = LocalDate.now();
            Stays stay = (room, guest, guests, from, to) -> bookings.save(
                    new Booking(room, guest, guests, today.plusDays(from), today.plusDays(to)));

            stay.add(garden, "Maya Fernando", 2, -5, -2);
            stay.add(garden, "Jonas Weber", 2, 0, 2);
            stay.add(garden, "Aisha Khan", 1, 4, 7);
            stay.add(garden, "Lucas Martin", 2, 10, 13);

            stay.add(sea, "Priya Nair", 2, -2, 0);
            stay.add(sea, "Tom Becker", 2, 1, 4);
            stay.add(sea, "Sofia Rossi", 2, 6, 9);

            stay.add(family, "Daniel Silva", 4, -3, 1);
            stay.add(family, "Emma Clarke", 3, 3, 6);
            stay.add(family, "Kenji Sato", 4, 8, 11);

            stay.add(single, "Nora Haddad", 1, -1, 3);
            stay.add(single, "Ben Okoro", 1, 5, 7);
            stay.add(single, "Ines Costa", 1, 9, 12);
        };
    }

    private interface Stays {
        void add(Room room, String guest, int guests, int fromDay, int toDay);
    }
}
