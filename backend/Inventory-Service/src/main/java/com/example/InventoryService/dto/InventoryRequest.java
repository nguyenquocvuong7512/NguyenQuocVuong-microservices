package com.example.InventoryService.dto;

public record InventoryRequest(
        Long menuItemId,
        String itemName,
        Integer stockQuantity
) {
}
