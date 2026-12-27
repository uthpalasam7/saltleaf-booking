package com.saltleaf.booking;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class Room {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String name;
    private int capacity;
    private BigDecimal pricePerNight;

    protected Room() {}

    public Room(String name, int capacity, BigDecimal pricePerNight) {
        this.name = name;
        this.capacity = capacity;
        this.pricePerNight = pricePerNight;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public int getCapacity() { return capacity; }
    public BigDecimal getPricePerNight() { return pricePerNight; }
}
