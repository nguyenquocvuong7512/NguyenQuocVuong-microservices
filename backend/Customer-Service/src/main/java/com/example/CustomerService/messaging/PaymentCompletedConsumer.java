package com.example.CustomerService.messaging;

import com.example.CustomerService.config.RabbitMQConfig;
import com.example.CustomerService.dto.PaymentCompletedEvent;
import com.example.CustomerService.entity.Customer;
import com.example.CustomerService.entity.ProcessedPayment;
import com.example.CustomerService.repository.CustomerRepository;
import com.example.CustomerService.repository.ProcessedPaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class PaymentCompletedConsumer {

    private static final Logger log = LoggerFactory.getLogger(PaymentCompletedConsumer.class);
    private static final BigDecimal POINT_RATE = BigDecimal.valueOf(10000);

    private final CustomerRepository customerRepository;
    private final ProcessedPaymentRepository processedPaymentRepository;

    public PaymentCompletedConsumer(
            CustomerRepository customerRepository,
            ProcessedPaymentRepository processedPaymentRepository
    ) {
        this.customerRepository = customerRepository;
        this.processedPaymentRepository = processedPaymentRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.CUSTOMER_PAYMENT_QUEUE)
    @Transactional
    public void handlePaymentCompleted(PaymentCompletedEvent event) {
        if (event.customerId() == null) {
            log.info("Skip loyalty points for walk-in customer (paymentId={}, orderId={})",
                    event.paymentId(), event.orderId());
            return;
        }

        if (event.paymentId() != null && processedPaymentRepository.existsById(event.paymentId())) {
            log.info("Payment already processed for loyalty points: paymentId={}", event.paymentId());
            return;
        }

        Customer customer = customerRepository.findById(event.customerId()).orElse(null);
        if (customer == null) {
            log.warn("Customer not found for customerId={}, paymentId={}", event.customerId(), event.paymentId());
            return;
        }

        int earnedPoints = event.amount() != null
                ? event.amount().divide(POINT_RATE, 0, RoundingMode.DOWN).intValue()
                : 0;

        customer.setPoints(customer.getPoints() + earnedPoints);
        customerRepository.save(customer);

        if (event.paymentId() != null) {
            processedPaymentRepository.save(new ProcessedPayment(event.paymentId()));
        }

        log.info("Added {} points to customerId={} (new total={}) for paymentId={}",
                earnedPoints, customer.getId(), customer.getPoints(), event.paymentId());
    }
}
