package com.saltleaf.booking;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Entity
public class Booking {
    public enum Status { CONFIRMED, CANCELLED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false)
    private Room room;
    private String guestName;
    private int guests;
    private LocalDate checkIn;
    private LocalDate checkOut;
    private BigDecimal totalPrice;
    @Enumerated(EnumType.STRING)
    private Status status = Status.CONFIRMED;

    protected Booking() {}

    public Booking(Room room, String guestName, int guests, LocalDate checkIn, LocalDate checkOut) {
        this.room = room;
        this.guestName = guestName;
        this.guests = guests;
        this.checkIn = checkIn;
        this.checkOut = checkOut;
        this.totalPrice = room.getPricePerNight()
                .multiply(BigDecimal.valueOf(ChronoUnit.DAYS.between(checkIn, checkOut)));
    }

    public void cancel() { this.status = Status.CANCELLED; }

    public Long getId() { return id; }
    public Room getRoom() { return room; }
    public String getGuestName() { return guestName; }
    public int getGuests() { return guests; }
    public LocalDate getCheckIn() { return checkIn; }
    public LocalDate getCheckOut() { return checkOut; }
    public BigDecimal getTotalPrice() { return totalPrice; }
    public Status getStatus() { return status; }
}
