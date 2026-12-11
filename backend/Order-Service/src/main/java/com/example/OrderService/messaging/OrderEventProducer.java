package com.example.OrderService.messaging;

import com.example.OrderService.config.RabbitMQConfig;
import com.example.OrderService.dto.OrderCreatedEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class OrderEventProducer {

    private final RabbitTemplate rabbitTemplate;

    public OrderEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendOrderCreatedEvent(OrderCreatedEvent event) {
        System.out.println("[OrderEventProducer] Gửi OrderCreatedEvent qua exchange ["
                + RabbitMQConfig.ORDER_EXCHANGE + "] với routingKey ["
                + RabbitMQConfig.ORDER_CREATED_ROUTING_KEY + "]: " + event);
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.ORDER_EXCHANGE,
                RabbitMQConfig.ORDER_CREATED_ROUTING_KEY,
                event
        );
    }
}
