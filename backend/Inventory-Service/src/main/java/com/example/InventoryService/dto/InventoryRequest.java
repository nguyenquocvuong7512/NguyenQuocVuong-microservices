package com.example.InventoryService.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record InventoryRequest(
        @NotNull(message = "menuItemId không được để trống") Long menuItemId,
        @NotBlank(message = "Tên món không được để trống") String itemName,
        @NotNull(message = "Số lượng tồn kho không được để trống") @Min(value = 0, message = "Số lượng tồn kho phải >= 0") Integer stockQuantity
) {
}
