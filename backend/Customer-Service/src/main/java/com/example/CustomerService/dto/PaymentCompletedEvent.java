package com.example.CustomerService.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentCompletedEvent(
        Long paymentId,
        Long orderId,
        Long customerId,
        BigDecimal amount,
        String paymentMethod,
        LocalDateTime paidAt
) {
}
