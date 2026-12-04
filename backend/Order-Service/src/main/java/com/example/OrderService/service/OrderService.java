package com.example.OrderService.service;

import com.example.OrderService.entity.CafeTable;
import com.example.OrderService.entity.Order;
import com.example.OrderService.entity.OrderItem;
import com.example.OrderService.repository.CafeTableRepository;
import com.example.OrderService.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CafeTableRepository cafeTableRepository;

    public OrderService(OrderRepository orderRepository, CafeTableRepository cafeTableRepository) {
        this.orderRepository = orderRepository;
        this.cafeTableRepository = cafeTableRepository;
    }

    public List<Order> getAll() {
        return orderRepository.findAll();
    }

    public Order getById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng ID: " + id));
    }

    public Order create(Order order) {
        if (order.getOrderCode() == null || order.getOrderCode().isBlank()) {
            order.setOrderCode("ORD-" + System.currentTimeMillis());
        }

        if (order.getTable() != null && order.getTable().getId() != null) {
            Long tableId = order.getTable().getId();
            CafeTable table = cafeTableRepository.findById(tableId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Không tìm thấy bàn ID: " + tableId));
            order.setTable(table);
        }

        BigDecimal total = BigDecimal.ZERO;
        if (order.getItems() != null) {
            for (OrderItem item : order.getItems()) {
                item.setOrder(order);
                BigDecimal subtotal = item.getUnitPrice()
                        .multiply(BigDecimal.valueOf(item.getQuantity()));
                item.setSubtotal(subtotal);
                total = total.add(subtotal);
            }
        }
        order.setTotalAmount(total);

        return orderRepository.save(order);
    }

    public Order update(Long id, Order details) {
        Order existing = getById(id);
        if (details.getStatus() != null) {
            existing.setStatus(details.getStatus());
        }
        if (details.getNote() != null) {
            existing.setNote(details.getNote());
        }
        if (details.getOrderType() != null) {
            existing.setOrderType(details.getOrderType());
        }
        if (details.getCustomerName() != null) {
            existing.setCustomerName(details.getCustomerName());
        }
        return orderRepository.save(existing);
    }

    public void delete(Long id) {
        Order existing = getById(id);
        orderRepository.delete(existing);
    }
}
