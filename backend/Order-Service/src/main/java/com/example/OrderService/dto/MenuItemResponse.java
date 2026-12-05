package com.example.OrderService.dto;

import java.math.BigDecimal;

public record MenuItemResponse(
        Long id,
        String name,
        BigDecimal price,
        Boolean isAvailable) {
}