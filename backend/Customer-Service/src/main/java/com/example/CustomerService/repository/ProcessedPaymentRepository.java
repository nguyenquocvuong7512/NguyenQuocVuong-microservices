package com.example.CustomerService.repository;

import com.example.CustomerService.entity.ProcessedPayment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProcessedPaymentRepository extends JpaRepository<ProcessedPayment, Long> {
}
