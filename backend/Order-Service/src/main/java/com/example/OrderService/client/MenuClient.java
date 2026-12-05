package com.example.OrderService.client;

import com.example.OrderService.dto.MenuItemResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class MenuClient {

    private final RestClient restClient;

    public MenuClient(@Value("${services.menu.url}") String url) {
        this.restClient = RestClient.create(url);
    }

    public MenuItemResponse getById(Long id) {
        return restClient.get()
                .uri("/api/menu-items/{id}", id)
                .retrieve()
                .body(MenuItemResponse.class);
    }
}