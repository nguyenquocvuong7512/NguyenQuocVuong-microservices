package com.example.OrderService.service;

import com.example.OrderService.dto.CafeTableRequest;
import com.example.OrderService.dto.CafeTableResponse;
import com.example.OrderService.entity.CafeTable;
import com.example.OrderService.exception.ResourceNotFoundException;
import com.example.OrderService.repository.CafeTableRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CafeTableService {

    private final CafeTableRepository cafeTableRepository;

    public CafeTableService(CafeTableRepository cafeTableRepository) {
        this.cafeTableRepository = cafeTableRepository;
    }

    private CafeTableResponse toResponse(CafeTable table) {
        return new CafeTableResponse(
                table.getId(),
                table.getTableName(),
                table.getCapacity(),
                table.getStatus()
        );
    }

    private CafeTable findEntityById(Long id) {
        return cafeTableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bàn ID: " + id));
    }

    public List<CafeTableResponse> getAll() {
        return cafeTableRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CafeTableResponse getById(Long id) {
        return toResponse(findEntityById(id));
    }

    public CafeTableResponse create(CafeTableRequest request) {
        CafeTable table = new CafeTable();
        table.setTableName(request.tableName().trim());
        table.setCapacity(request.capacity());
        table.setStatus(request.status() != null && !request.status().isBlank() ? request.status() : "AVAILABLE");
        return toResponse(cafeTableRepository.save(table));
    }

    public CafeTableResponse update(Long id, CafeTableRequest request) {
        CafeTable existing = findEntityById(id);
        existing.setTableName(request.tableName().trim());
        existing.setCapacity(request.capacity());
        if (request.status() != null && !request.status().isBlank()) {
            existing.setStatus(request.status());
        }
        return toResponse(cafeTableRepository.save(existing));
    }

    public void delete(Long id) {
        CafeTable existing = findEntityById(id);
        cafeTableRepository.delete(existing);
    }
}
