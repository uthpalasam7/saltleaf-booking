package com.saltleaf.booking;

import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface RoomRepository extends JpaRepository<Room, Long> {

    /** Locks the room row, so two requests cannot book the same room at the same moment. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Room r where r.id = :id")
    Optional<Room> findForBooking(@Param("id") Long id);

    @Query("""
            select r from Room r where not exists (
                select b from Booking b where b.room = r
                  and b.status = com.saltleaf.booking.Booking.Status.CONFIRMED
                  and b.checkIn < :checkOut and b.checkOut > :checkIn)
            order by r.name""")
    List<Room> findAvailable(@Param("checkIn") LocalDate checkIn, @Param("checkOut") LocalDate checkOut);
}
