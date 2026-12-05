package com.example.MenuService.dto;

import java.math.BigDecimal;

public record MenuItemResponse(
        Long id,
        String name,
        BigDecimal price,
        String description,
        String imageUrl,
        Boolean isAvailable,
        Long categoryId,
        String categoryName) {
}