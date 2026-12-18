package com.example.PaymentService.service;

import com.example.PaymentService.client.OrderClient;
import com.example.PaymentService.dto.OrderSummaryResponse;
import com.example.PaymentService.dto.PaymentCompletedEvent;
import com.example.PaymentService.dto.PaymentRequest;
import com.example.PaymentService.dto.PaymentResponse;
import com.example.PaymentService.dto.RevenueResponse;
import com.example.PaymentService.entity.Payment;
import com.example.PaymentService.exception.ResourceNotFoundException;
import com.example.PaymentService.messaging.PaymentEventProducer;
import com.example.PaymentService.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {

    private static final String STATUS_COMPLETED = "COMPLETED";

    private final PaymentRepository paymentRepository;
    private final OrderClient orderClient;
    private final PaymentEventProducer paymentEventProducer;

    public PaymentService(
            PaymentRepository paymentRepository,
            OrderClient orderClient,
            PaymentEventProducer paymentEventProducer
    ) {
        this.paymentRepository = paymentRepository;
        this.orderClient = orderClient;
        this.paymentEventProducer = paymentEventProducer;
    }

    @Transactional
    public PaymentResponse createPayment(PaymentRequest request) {
        if (paymentRepository.existsByOrderIdAndStatus(request.getOrderId(), STATUS_COMPLETED)) {
            throw new IllegalStateException("Đơn hàng #" + request.getOrderId() + " đã được thanh toán");
        }

        OrderSummaryResponse order = orderClient.getOrderById(request.getOrderId());
        if (order == null || order.getTotalAmount() == null) {
            throw new ResourceNotFoundException("Không tìm thấy thông tin đơn hàng #" + request.getOrderId());
        }

        Payment payment = new Payment();
        payment.setOrderId(order.getId());
        payment.setCustomerId(order.getCustomerId());
        payment.setAmount(order.getTotalAmount());
        payment.setPaymentMethod(request.getPaymentMethod().trim().toUpperCase());
        payment.setStatus(STATUS_COMPLETED);
        payment.setPaidAt(LocalDateTime.now());

        Payment saved = paymentRepository.save(payment);

        paymentEventProducer.publishPaymentCompleted(new PaymentCompletedEvent(
                saved.getId(),
                saved.getOrderId(),
                saved.getCustomerId(),
                saved.getAmount(),
                saved.getPaymentMethod(),
                saved.getPaidAt()
        ));

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsByOrderId(Long orderId) {
        return paymentRepository.findByOrderId(orderId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public RevenueResponse getRevenue() {
        BigDecimal totalRevenue = paymentRepository.sumCompletedRevenue();
        long completedCount = paymentRepository.countByStatus(STATUS_COMPLETED);
        return new RevenueResponse(totalRevenue, completedCount);
    }

    private PaymentResponse toResponse(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getOrderId(),
                payment.getCustomerId(),
                payment.getAmount(),
                payment.getPaymentMethod(),
                payment.getStatus(),
                payment.getPaidAt()
        );
    }
}
