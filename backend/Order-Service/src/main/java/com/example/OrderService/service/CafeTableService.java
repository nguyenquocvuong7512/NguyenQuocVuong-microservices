package com.example.OrderService.service;

import com.example.OrderService.entity.CafeTable;
import com.example.OrderService.repository.CafeTableRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CafeTableService {

    private final CafeTableRepository cafeTableRepository;

    public CafeTableService(CafeTableRepository cafeTableRepository) {
        this.cafeTableRepository = cafeTableRepository;
    }

    public List<CafeTable> getAll() {
        return cafeTableRepository.findAll();
    }

    public CafeTable getById(Long id) {
        return cafeTableRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy bàn ID: " + id));
    }

    public CafeTable create(CafeTable table) {
        return cafeTableRepository.save(table);
    }

    public CafeTable update(Long id, CafeTable details) {
        CafeTable existing = getById(id);
        existing.setTableName(details.getTableName());
        if (details.getCapacity() != null) {
            existing.setCapacity(details.getCapacity());
        }
        if (details.getStatus() != null) {
            existing.setStatus(details.getStatus());
        }
        return cafeTableRepository.save(existing);
    }

    public void delete(Long id) {
        CafeTable existing = getById(id);
        cafeTableRepository.delete(existing);
    }
}
