package com.example.PaymentService.dto;

import java.math.BigDecimal;

public record RevenueResponse(
        BigDecimal totalRevenue,
        long completedPayments
) {
}
