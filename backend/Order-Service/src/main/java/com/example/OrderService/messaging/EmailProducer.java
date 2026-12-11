package com.example.OrderService.messaging;

import com.example.OrderService.config.RabbitMQConfig;
import com.example.OrderService.dto.EmailMessageDTO;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class EmailProducer {

    private final RabbitTemplate rabbitTemplate;

    public EmailProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendEmailMessage(EmailMessageDTO message) {
        System.out.println("Producer gửi JSON message vào queue [" + RabbitMQConfig.EMAIL_QUEUE + "] trên thread ["
                + Thread.currentThread().getName() + "]: " + message);
        rabbitTemplate.convertAndSend(RabbitMQConfig.EMAIL_QUEUE, message);
    }
}
