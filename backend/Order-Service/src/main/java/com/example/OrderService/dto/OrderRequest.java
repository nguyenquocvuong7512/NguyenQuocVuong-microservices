package com.example.OrderService.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record OrderRequest(
        Long tableId, // Có thể null nếu khách mang về (TAKEAWAY)
        String orderType, // Ví dụ: "DINE_IN" hoặc "TAKEAWAY"
        Long customerId,
        String customerName,
        String note,

        @NotEmpty(message = "Phiếu gọi món phải có ít nhất 1 món") List<@NotNull @Valid OrderItemRequest> items) {
}