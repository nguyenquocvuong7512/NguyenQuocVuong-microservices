package com.example.OrderService.dto;

import java.math.BigDecimal;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderCode,
        Long tableId,
        String orderType,
        Long customerId,
        String customerName,
        String status,
        String note,
        BigDecimal totalAmount,
        List<OrderItemResponse> items) {
}