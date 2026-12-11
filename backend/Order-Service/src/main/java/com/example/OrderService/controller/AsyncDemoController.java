package com.example.OrderService.controller;

import com.example.OrderService.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailService emailService;

    public AsyncDemoController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping("/order")
    public ResponseEntity<String> placeOrderDemo() {
        long startTime = System.currentTimeMillis();
        System.out.println("Nhận request đặt hàng trên thread: " + Thread.currentThread().getName());

        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ResponseEntity.internalServerError().body("Xử lý đặt hàng bị gián đoạn.");
        }

        emailService.sendEmail();

        long elapsedTime = System.currentTimeMillis() - startTime;
        return ResponseEntity.ok("Đặt hàng thành công! Thời gian phản hồi: " + elapsedTime + " ms (Request thread: "
                + Thread.currentThread().getName() + ")");
    }
}
