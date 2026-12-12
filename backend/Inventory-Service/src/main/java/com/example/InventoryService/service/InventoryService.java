package com.example.InventoryService.service;

import com.example.InventoryService.dto.OrderCreatedEvent;
import com.example.InventoryService.dto.OrderItemEvent;
import com.example.InventoryService.entity.MenuItemStock;
import com.example.InventoryService.entity.ProcessedOrder;
import com.example.InventoryService.repository.MenuItemStockRepository;
import com.example.InventoryService.repository.ProcessedOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class InventoryService {

    private final MenuItemStockRepository stockRepository;
    private final ProcessedOrderRepository processedOrderRepository;

    public InventoryService(
            MenuItemStockRepository stockRepository,
            ProcessedOrderRepository processedOrderRepository) {
        this.stockRepository = stockRepository;
        this.processedOrderRepository = processedOrderRepository;
    }

    public List<MenuItemStock> getAllStock() {
        return stockRepository.findAll();
    }

    public MenuItemStock getStockById(Long id) {
        return stockRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tồn kho ID: " + id));
    }

    public MenuItemStock upsertStock(Long menuItemId, String itemName, Integer stockQuantity) {
        if (menuItemId == null || stockQuantity == null || stockQuantity < 0) {
            throw new IllegalArgumentException("menuItemId và stockQuantity (>= 0) không hợp lệ.");
        }
        MenuItemStock stock = stockRepository.findByMenuItemId(menuItemId)
                .orElseGet(MenuItemStock::new);
        stock.setMenuItemId(menuItemId);
        stock.setItemName(itemName);
        stock.setStockQuantity(stockQuantity);
        return stockRepository.save(stock);
    }

    public MenuItemStock updateStock(Long id, String itemName, Integer stockQuantity) {
        if (stockQuantity == null || stockQuantity < 0) {
            throw new IllegalArgumentException("stockQuantity phải >= 0.");
        }
        MenuItemStock stock = getStockById(id);
        if (itemName != null) {
            stock.setItemName(itemName);
        }
        stock.setStockQuantity(stockQuantity);
        return stockRepository.save(stock);
    }

    public void deleteStock(Long id) {
        MenuItemStock stock = getStockById(id);
        stockRepository.delete(stock);
    }

    @Transactional
    public void deductStock(OrderCreatedEvent event) {
        if (event == null || event.orderCode() == null || event.orderCode().isBlank()
                || event.items() == null || event.items().isEmpty()) {
            System.err.println("[InventoryService] Message không hợp lệ, bỏ qua xử lý.");
            return;
        }

        if (processedOrderRepository.existsByOrderCode(event.orderCode())) {
            System.out.println("[InventoryService] Đơn hàng " + event.orderCode() + " đã được xử lý trước đó, bỏ qua để tránh trừ trùng.");
            return;
        }

        for (OrderItemEvent item : event.items()) {
            if (item.menuItemId() == null || item.quantity() == null || item.quantity() <= 0) {
                System.err.println("[InventoryService] Dữ liệu món không hợp lệ trong đơn " + event.orderCode() + ": " + item);
                continue;
            }

            Optional<MenuItemStock> stockOpt = stockRepository.findByMenuItemId(item.menuItemId());
            if (stockOpt.isEmpty()) {
                System.err.println("[InventoryService] Không tìm thấy tồn kho cho món ID: " + item.menuItemId()
                        + " (" + item.itemName() + ")");
                continue;
            }

            MenuItemStock stock = stockOpt.get();
            if (stock.getStockQuantity() < item.quantity()) {
                System.err.println("[InventoryService] Tồn kho không đủ cho món " + stock.getItemName()
                        + " (hiện có: " + stock.getStockQuantity() + ", cần trừ: " + item.quantity() + ")");
                continue;
            }

            stock.setStockQuantity(stock.getStockQuantity() - item.quantity());
            stockRepository.save(stock);
            System.out.println("[InventoryService] Đã trừ " + item.quantity() + " cho món " + stock.getItemName()
                    + ". Tồn kho còn lại: " + stock.getStockQuantity());
        }

        processedOrderRepository.save(new ProcessedOrder(event.orderCode()));
    }
}
