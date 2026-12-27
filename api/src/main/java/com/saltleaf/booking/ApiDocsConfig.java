package com.saltleaf.booking;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Title and description shown on the API documents page. */
@Configuration
public class ApiDocsConfig {

    @Bean
    public OpenAPI bookingApiInfo() {
        return new OpenAPI().info(new Info()
                .title("Saltleaf Stay Booking API")
                .version("1.0.0")
                .description("Demo project: rooms, availability and bookings for a guesthouse. "
                        + "A room cannot be booked twice for the same dates."));
    }
}
