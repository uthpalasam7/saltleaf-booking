package com.saltleaf.booking;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @EntityGraph(attributePaths = "room")
    List<Booking> findAllByOrderByCheckInAsc();

    /** Two stays overlap when each one starts before the other ends. */
    @Query("""
            select count(b) > 0 from Booking b
            where b.room = :room
              and b.status = com.saltleaf.booking.Booking.Status.CONFIRMED
              and b.checkIn < :checkOut and b.checkOut > :checkIn""")
    boolean isTaken(@Param("room") Room room,
                    @Param("checkIn") LocalDate checkIn,
                    @Param("checkOut") LocalDate checkOut);
}
