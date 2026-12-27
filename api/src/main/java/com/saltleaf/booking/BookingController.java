package com.saltleaf.booking;

import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Bookings")
@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingRepository bookings;
    private final BookingService service;

    public BookingController(BookingRepository bookings, BookingService service) {
        this.bookings = bookings;
        this.service = service;
    }

    public record NewBooking(
            @NotNull Long roomId,
            @NotBlank String guestName,
            @Min(1) int guests,
            @NotNull @FutureOrPresent LocalDate checkIn,
            @NotNull LocalDate checkOut) {}

    @GetMapping
    public List<Booking> all() {
        return bookings.findAllByOrderByCheckInAsc();
    }

    @GetMapping("/{id}")
    public Booking one(@PathVariable Long id) {
        return service.find(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @ApiResponse(responseCode = "201", description = "Booking made")
    @ApiResponse(responseCode = "400", description = "Dates or number of guests are not valid",
            content = @Content(mediaType = "application/problem+json",
                    schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "404", description = "Room not found",
            content = @Content(mediaType = "application/problem+json",
                    schema = @Schema(implementation = ProblemDetail.class)))
    @ApiResponse(responseCode = "409", description = "The room is already booked for these dates",
            content = @Content(mediaType = "application/problem+json",
                    schema = @Schema(implementation = ProblemDetail.class)))
    public Booking create(@Valid @RequestBody NewBooking b) {
        return service.book(b.roomId(), b.guestName(), b.guests(), b.checkIn(), b.checkOut());
    }

    @PostMapping("/{id}/cancel")
    public Booking cancel(@PathVariable Long id) {
        return service.cancel(id);
    }
}
