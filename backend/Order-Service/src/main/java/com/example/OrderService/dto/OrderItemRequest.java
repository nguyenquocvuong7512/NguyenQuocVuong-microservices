package com.example.OrderService.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record OrderItemRequest(
        @NotNull(message = "Mã món không được để trống") @Positive(message = "Mã món phải là số dương") Long menuItemId,

        @NotNull(message = "Số lượng không được để trống") @Min(value = 1, message = "Số lượng phải lớn hơn hoặc bằng 1") Integer quantity) {
}