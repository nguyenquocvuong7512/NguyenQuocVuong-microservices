package com.example.OrderService.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CafeTableRequest(
        @NotBlank(message = "Tên bàn không được để trống")
        @Size(max = 50, message = "Tên bàn tối đa 50 ký tự")
        String tableName,

        @NotNull(message = "Sức chứa không được để trống")
        @Min(value = 1, message = "Sức chứa phải lớn hơn 0")
        Integer capacity,

        @Size(max = 20, message = "Trạng thái tối đa 20 ký tự")
        String status
) {}
