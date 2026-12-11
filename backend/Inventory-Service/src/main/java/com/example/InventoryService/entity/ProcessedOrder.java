package com.example.InventoryService.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "processed_orders")
public class ProcessedOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String orderCode;

    private LocalDateTime processedAt;

    public ProcessedOrder() {
    }

    public ProcessedOrder(String orderCode) {
        this.orderCode = orderCode;
        this.processedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getOrderCode() {
        return orderCode;
    }

    public LocalDateTime getProcessedAt() {
        return processedAt;
    }
}
