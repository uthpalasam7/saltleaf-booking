package com.saltleaf.booking;

import java.time.LocalDate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BookingService {
    private final RoomRepository rooms;
    private final BookingRepository bookings;

    public BookingService(RoomRepository rooms, BookingRepository bookings) {
        this.rooms = rooms;
        this.bookings = bookings;
    }

    @Transactional
    public Booking book(Long roomId, String guestName, int guests, LocalDate checkIn, LocalDate checkOut) {
        requireValidDates(checkIn, checkOut);
        Room room = rooms.findForBooking(roomId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Room not found"));
        if (guests > room.getCapacity()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This room takes up to " + room.getCapacity() + " guests");
        }
        if (bookings.isTaken(room, checkIn, checkOut)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The room is already booked for these dates");
        }
        return bookings.save(new Booking(room, guestName, guests, checkIn, checkOut));
    }

    @Transactional
    public Booking cancel(Long id) {
        Booking booking = find(id);
        booking.cancel();
        return booking;
    }

    @Transactional(readOnly = true)
    public Booking find(Long id) {
        return bookings.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
    }

    void requireValidDates(LocalDate checkIn, LocalDate checkOut) {
        if (!checkOut.isAfter(checkIn)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Check-out must be after check-in");
        }
    }
}
