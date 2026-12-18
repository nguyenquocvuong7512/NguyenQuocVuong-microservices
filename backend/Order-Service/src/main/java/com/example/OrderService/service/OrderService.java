package com.example.OrderService.service;

import com.example.OrderService.client.MenuClient;
import com.example.OrderService.dto.*;
import com.example.OrderService.entity.CafeTable;
import com.example.OrderService.entity.Order;
import com.example.OrderService.entity.OrderItem;
import com.example.OrderService.exception.ResourceNotFoundException;
import com.example.OrderService.messaging.OrderEventProducer;
import com.example.OrderService.repository.CafeTableRepository;
import com.example.OrderService.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CafeTableRepository cafeTableRepository;
    private final MenuClient menuClient;
    private final OrderEventProducer orderEventProducer;

    public OrderService(
            OrderRepository orderRepository,
            CafeTableRepository cafeTableRepository,
            MenuClient menuClient,
            OrderEventProducer orderEventProducer) {
        this.orderRepository = orderRepository;
        this.cafeTableRepository = cafeTableRepository;
        this.menuClient = menuClient;
        this.orderEventProducer = orderEventProducer;
    }

    public MenuItemResponse getMenuItem(Long menuItemId) {
        return menuClient.getById(menuItemId);
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems() == null
                ? List.of()
                : order.getItems().stream()
                        .map(item -> new OrderItemResponse(
                                item.getId(),
                                item.getMenuItemId(),
                                item.getItemName(), // Đổi thành getItemName()
                                item.getUnitPrice(),
                                item.getQuantity(),
                                item.getSubtotal()))
                        .toList();

        return new OrderResponse(
                order.getId(),
                order.getOrderCode(),
                order.getTable() != null ? order.getTable().getId() : null,
                order.getOrderType(),
                order.getCustomerId(),
                order.getCustomerName(),
                order.getStatus(),
                order.getNote(),
                order.getTotalAmount(),
                itemResponses);
    }

    public List<OrderResponse> getAll() {
        return orderRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public OrderResponse getById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng ID: " + id));
        return toResponse(order);
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        Order order = new Order();
        order.setOrderCode("ORD-" + System.currentTimeMillis());
        order.setOrderType(request.orderType() != null ? request.orderType() : "DINE_IN");
        order.setCustomerId(request.customerId());
        order.setCustomerName(request.customerName());
        order.setNote(request.note());
        order.setStatus("PENDING");

        if (request.tableId() != null) {
            CafeTable table = cafeTableRepository.findById(request.tableId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bàn ID: " + request.tableId()));
            order.setTable(table);
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderItemRequest itemReq : request.items()) {
            // 1. Gọi đồng bộ sang Menu-Service lấy thông tin & giá món
            MenuItemResponse menuItem = menuClient.getById(itemReq.menuItemId());

            if (Boolean.FALSE.equals(menuItem.isAvailable())) {
                throw new IllegalStateException("Món '" + menuItem.name() + "' hiện đã hết hàng!");
            }

            // 2. Tính thành tiền từng món
            BigDecimal subtotal = menuItem.price()
                    .multiply(BigDecimal.valueOf(itemReq.quantity()));
            totalAmount = totalAmount.add(subtotal);

            // 3. Tạo OrderItem tương ứng
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMenuItemId(menuItem.id());
            orderItem.setItemName(menuItem.name()); // Gán tên món lấy từ Menu-Service vào cột item_name
            orderItem.setUnitPrice(menuItem.price());
            orderItem.setQuantity(itemReq.quantity());
            orderItem.setSubtotal(subtotal);
            orderItems.add(orderItem);
        }

        order.setItems(orderItems);
        order.setTotalAmount(totalAmount);

        Order savedOrder = orderRepository.save(order);

        List<OrderItemEvent> itemEvents = savedOrder.getItems().stream()
                .map(item -> new OrderItemEvent(item.getMenuItemId(), item.getItemName(), item.getQuantity()))
                .toList();
        orderEventProducer.sendOrderCreatedEvent(new OrderCreatedEvent(savedOrder.getOrderCode(), itemEvents));

        return toResponse(savedOrder);
    }

    public OrderResponse update(Long id, OrderUpdateRequest details) {
        Order existing = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng ID: " + id));

        if (details.status() != null) {
            existing.setStatus(details.status());
        }
        if (details.note() != null) {
            existing.setNote(details.note());
        }
        if (details.orderType() != null) {
            existing.setOrderType(details.orderType());
        }
        if (details.customerName() != null) {
            existing.setCustomerName(details.customerName());
        }
        return toResponse(orderRepository.save(existing));
    }

    public void delete(Long id) {
        Order existing = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng ID: " + id));
        orderRepository.delete(existing);
    }
}