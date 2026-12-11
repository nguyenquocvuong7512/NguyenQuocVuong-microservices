package com.example.OrderService.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Async
    public void sendEmail() {
        System.out.println("Bắt đầu gửi email xác nhận đơn hàng trên thread: " + Thread.currentThread().getName());
        try {
            Thread.sleep(5000);
            System.out.println("Đã gửi email xác nhận đơn hàng thành công trên thread: " + Thread.currentThread().getName());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.err.println("Quá trình gửi email bị gián đoạn trên thread: " + Thread.currentThread().getName());
        }
    }
}
