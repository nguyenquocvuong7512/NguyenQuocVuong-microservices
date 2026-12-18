package com.example.OrderService.messaging;

import com.example.OrderService.config.RabbitMQConfig;
import com.example.OrderService.dto.PaymentCompletedEvent;
import com.example.OrderService.entity.Order;
import com.example.OrderService.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class PaymentEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(PaymentEventConsumer.class);

    private final OrderRepository orderRepository;

    public PaymentEventConsumer(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.ORDER_PAYMENT_QUEUE)
    @Transactional
    public void handlePaymentCompleted(PaymentCompletedEvent event) {
        log.info("Received PaymentCompletedEvent for orderId={}, paymentId={}", event.orderId(), event.paymentId());

        Order order = orderRepository.findById(event.orderId()).orElse(null);
        if (order == null) {
            log.warn("Order not found for paymentId={}, orderId={}", event.paymentId(), event.orderId());
            return;
        }

        order.setStatus("PAID");
        orderRepository.save(order);
        log.info("Updated orderId={} status to PAID", event.orderId());
    }
}
