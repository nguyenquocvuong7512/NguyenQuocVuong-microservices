package com.example.OrderService.dto;

public record OrderItemEvent(
        Long menuItemId,
        String itemName,
        Integer quantity
) {
}
