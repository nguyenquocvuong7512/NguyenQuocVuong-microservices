package com.example.OrderService.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        Long menuItemId,
        String menuItemName,
        BigDecimal unitPrice,
        Integer quantity,
        BigDecimal subtotal) {
}