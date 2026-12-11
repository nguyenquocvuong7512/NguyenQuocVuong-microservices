package com.example.InventoryService.controller;

import com.example.InventoryService.entity.MenuItemStock;
import com.example.InventoryService.service.InventoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public ResponseEntity<List<MenuItemStock>> getAllStock() {
        return ResponseEntity.ok(inventoryService.getAllStock());
    }

    @PostMapping
    public ResponseEntity<MenuItemStock> upsertStock(@RequestBody MenuItemStock request) {
        return ResponseEntity.ok(
                inventoryService.upsertStock(request.getMenuItemId(), request.getItemName(), request.getStockQuantity())
        );
    }
}
