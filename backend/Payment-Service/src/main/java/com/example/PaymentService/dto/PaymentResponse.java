package com.example.PaymentService.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long id,
        Long orderId,
        Long customerId,
        BigDecimal amount,
        String paymentMethod,
        String status,
        LocalDateTime paidAt
) {
}
