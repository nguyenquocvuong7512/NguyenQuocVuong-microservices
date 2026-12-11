package com.example.OrderService.dto;

public record EmailMessageDTO(
        String toEmail,
        String subject,
        String body
) {
}
