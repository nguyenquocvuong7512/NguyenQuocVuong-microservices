package com.example.InventoryService.dto;

import com.example.InventoryService.entity.MenuItemStock;

public record InventoryResponse(
        Long id,
        Long menuItemId,
        String itemName,
        Integer stockQuantity
) {
    public static InventoryResponse fromEntity(MenuItemStock stock) {
        return new InventoryResponse(
                stock.getId(),
                stock.getMenuItemId(),
                stock.getItemName(),
                stock.getStockQuantity()
        );
    }
}
