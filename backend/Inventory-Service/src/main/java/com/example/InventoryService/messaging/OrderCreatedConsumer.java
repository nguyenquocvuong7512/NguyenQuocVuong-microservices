package com.example.InventoryService.messaging;

import com.example.InventoryService.config.RabbitMQConfig;
import com.example.InventoryService.dto.OrderCreatedEvent;
import com.example.InventoryService.service.InventoryService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class OrderCreatedConsumer {

    private final InventoryService inventoryService;

    public OrderCreatedConsumer(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_QUEUE)
    public void handleOrderCreated(OrderCreatedEvent event) {
        System.out.println("[InventoryConsumer] Nhận OrderCreatedEvent trên thread ["
                + Thread.currentThread().getName() + "]: " + event);
        inventoryService.deductStock(event);
    }
}
