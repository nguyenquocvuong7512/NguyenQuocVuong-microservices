package com.example.OrderService.controller;

import com.example.OrderService.entity.CafeTable;
import com.example.OrderService.service.CafeTableService;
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
    public ResponseEntity<List<CafeTable>> getAll() {
        return ResponseEntity.ok(cafeTableService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CafeTable> getById(@PathVariable Long id) {
        return ResponseEntity.ok(cafeTableService.getById(id));
    }

    @PostMapping
    public ResponseEntity<CafeTable> create(@RequestBody CafeTable table) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cafeTableService.create(table));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CafeTable> update(@PathVariable Long id, @RequestBody CafeTable details) {
        return ResponseEntity.ok(cafeTableService.update(id, details));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        cafeTableService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
