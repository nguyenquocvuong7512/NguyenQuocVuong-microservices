package com.example.OrderService.messaging;

import com.example.OrderService.config.RabbitMQConfig;
import com.example.OrderService.service.EmailService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EmailConsumer {

    private final EmailService emailService;

    public EmailConsumer(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = RabbitMQConfig.EMAIL_QUEUE)
    public void receiveMessage(String message) {
        System.out.println("Consumer nhận message trên thread [" + Thread.currentThread().getName() + "]: " + message);
        emailService.sendEmail();
    }
}
