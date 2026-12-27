package com.saltleaf.booking;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Rooms")
@RestController
@RequestMapping("/api/rooms")
public class RoomController {
    private final RoomRepository rooms;
    private final BookingService service;

    public RoomController(RoomRepository rooms, BookingService service) {
        this.rooms = rooms;
        this.service = service;
    }

    public record NewRoom(@NotBlank String name, @Min(1) int capacity, @NotNull @Positive BigDecimal pricePerNight) {}

    @GetMapping
    public List<Room> all() {
        return rooms.findAll(Sort.by("name"));
    }

    @GetMapping("/available")
    public List<Room> available(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut) {
        service.requireValidDates(checkIn, checkOut);
        return rooms.findAvailable(checkIn, checkOut);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Room add(@Valid @RequestBody NewRoom room) {
        return rooms.save(new Room(room.name(), room.capacity(), room.pricePerNight()));
    }
}
