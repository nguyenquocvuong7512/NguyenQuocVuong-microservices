package com.example.PaymentService.client;

import com.example.PaymentService.dto.OrderSummaryResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class OrderClient {

    private final RestClient restClient;

    public OrderClient(@Value("${services.order.url}") String url) {
        this.restClient = RestClient.create(url);
    }

    public OrderSummaryResponse getOrderById(Long id) {
        return restClient.get()
                .uri("/api/orders/{id}", id)
                .retrieve()
                .body(OrderSummaryResponse.class);
    }
}
