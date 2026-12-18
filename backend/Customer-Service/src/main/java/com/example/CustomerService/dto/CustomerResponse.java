package com.example.CustomerService.dto;

import java.time.LocalDateTime;

public record CustomerResponse(
        Long id,
        String fullName,
        String phone,
        Integer points,
        LocalDateTime createdAt
) {
}
