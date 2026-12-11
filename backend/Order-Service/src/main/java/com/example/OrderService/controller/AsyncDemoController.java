package com.example.OrderService.controller;

import com.example.OrderService.dto.EmailMessageDTO;
import com.example.OrderService.messaging.EmailProducer;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;

    public AsyncDemoController(EmailProducer emailProducer) {
        this.emailProducer = emailProducer;
    }

    @PostMapping("/order")
    public ResponseEntity<String> placeOrderDemo(@RequestBody EmailMessageDTO emailRequest) {
        long startTime = System.currentTimeMillis();
        System.out.println("Nhận request đặt hàng trên thread: " + Thread.currentThread().getName());

        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ResponseEntity.internalServerError().body("Xử lý đặt hàng bị gián đoạn.");
        }

        emailProducer.sendEmailMessage(emailRequest);

        long elapsedTime = System.currentTimeMillis() - startTime;
        return ResponseEntity.ok("Đặt hàng thành công! Đã gửi yêu cầu email JSON vào RabbitMQ. Thời gian phản hồi: "
                + elapsedTime + " ms (Request thread: " + Thread.currentThread().getName() + ")");
    }
}
