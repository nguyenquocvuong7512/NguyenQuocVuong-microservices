package com.example.OrderService.controller;

import com.example.OrderService.dto.CafeTableRequest;
import com.example.OrderService.dto.CafeTableResponse;
import com.example.OrderService.service.CafeTableService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tables")
public class CafeTableController {

    private final CafeTableService cafeTableService;

    public CafeTableController(CafeTableService cafeTableService) {
        this.cafeTableService = cafeTableService;
    }

    @GetMapping
    public ResponseEntity<List<CafeTableResponse>> getAll() {
        return ResponseEntity.ok(cafeTableService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CafeTableResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(cafeTableService.getById(id));
    }

    @PostMapping
    public ResponseEntity<CafeTableResponse> create(@Valid @RequestBody CafeTableRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cafeTableService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CafeTableResponse> update(@PathVariable Long id,
            @Valid @RequestBody CafeTableRequest request) {
        return ResponseEntity.ok(cafeTableService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        cafeTableService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
