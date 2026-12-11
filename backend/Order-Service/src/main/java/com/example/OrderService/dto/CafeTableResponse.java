package com.example.OrderService.dto;

public record CafeTableResponse(
        Long id,
        String tableName,
        Integer capacity,
        String status
) {}
