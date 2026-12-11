package com.example.InventoryService.repository;

import com.example.InventoryService.entity.ProcessedOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProcessedOrderRepository extends JpaRepository<ProcessedOrder, Long> {
    boolean existsByOrderCode(String orderCode);
}
