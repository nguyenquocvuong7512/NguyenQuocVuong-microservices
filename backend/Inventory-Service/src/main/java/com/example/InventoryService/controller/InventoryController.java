package com.example.InventoryService.controller;

import com.example.InventoryService.dto.InventoryRequest;
import com.example.InventoryService.dto.InventoryResponse;
import com.example.InventoryService.service.InventoryService;
import jakarta.validation.Valid;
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
    public ResponseEntity<List<InventoryResponse>> getAllStock() {
        List<InventoryResponse> response = inventoryService.getAllStock()
                .stream()
                .map(InventoryResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<InventoryResponse> getStockById(@PathVariable Long id) {
        return ResponseEntity.ok(InventoryResponse.fromEntity(inventoryService.getStockById(id)));
    }

    @PostMapping
    public ResponseEntity<InventoryResponse> upsertStock(@Valid @RequestBody InventoryRequest request) {
        return ResponseEntity.ok(
                InventoryResponse.fromEntity(
                        inventoryService.upsertStock(request.menuItemId(), request.itemName(), request.stockQuantity())
                )
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<InventoryResponse> updateStock(@PathVariable Long id, @Valid @RequestBody InventoryRequest request) {
        return ResponseEntity.ok(
                InventoryResponse.fromEntity(
                        inventoryService.updateStock(id, request.itemName(), request.stockQuantity())
                )
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStock(@PathVariable Long id) {
        inventoryService.deleteStock(id);
        return ResponseEntity.noContent().build();
    }
}
