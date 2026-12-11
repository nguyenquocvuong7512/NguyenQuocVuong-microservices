package com.example.OrderService.messaging;

import com.example.OrderService.config.RabbitMQConfig;
import com.example.OrderService.dto.EmailMessageDTO;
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
    public void receiveMessage(EmailMessageDTO message) {
        System.out.println("Consumer nhận DTO trên thread [" + Thread.currentThread().getName() + "]:");
        System.out.println("  - To: " + message.toEmail());
        System.out.println("  - Subject: " + message.subject());
        System.out.println("  - Body: " + message.body());
        emailService.sendEmail();
    }
}
