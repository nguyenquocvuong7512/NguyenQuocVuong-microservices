package com.example.MenuService.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record MenuItemRequest(
    @NotBlank(message = "Tên món không được để trống")
    @Size(max = 200, message = "Tên món tối đa 200 ký tự")
    String name,

    @NotNull(message = "Đơn giá không được để trống")
    @Positive(message = "Đơn giá phải lớn hơn 0")
    BigDecimal price,

    String description,
    String imageUrl,
    Boolean isAvailable,

    @NotNull(message = "Danh mục không được để trống")
    Long categoryId
) {}