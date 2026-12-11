package com.example.OrderService.dto;

import java.util.List;

public record OrderCreatedEvent(
        String orderCode,
        List<OrderItemEvent> items
) {
}
