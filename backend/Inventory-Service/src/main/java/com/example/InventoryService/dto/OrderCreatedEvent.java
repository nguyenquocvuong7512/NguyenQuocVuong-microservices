package com.example.InventoryService.dto;

import java.util.List;

public record OrderCreatedEvent(
        String orderCode,
        List<OrderItemEvent> items
) {
}
