package com.example.InventoryService.dto;

public record OrderItemEvent(
        Long menuItemId,
        String itemName,
        Integer quantity
) {
}
