package com.example.MenuService.service;

import com.example.MenuService.dto.CategoryRequest;
import com.example.MenuService.dto.CategoryResponse;
import com.example.MenuService.entity.Category;
import com.example.MenuService.exception.ResourceNotFoundException;
import com.example.MenuService.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getDescription()
        );
    }

    private Category findEntityById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + id));
    }

    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CategoryResponse getById(Long id) {
        return toResponse(findEntityById(id));
    }

    public CategoryResponse create(CategoryRequest request) {
        Category category = new Category();
        category.setName(request.name().trim());
        category.setDescription(request.description());
        return toResponse(categoryRepository.save(category));
    }

    public CategoryResponse update(Long id, CategoryRequest request) {
        Category existing = findEntityById(id);
        existing.setName(request.name().trim());
        existing.setDescription(request.description());
        return toResponse(categoryRepository.save(existing));
    }

    public void delete(Long id) {
        Category existing = findEntityById(id);
        categoryRepository.delete(existing);
    }
}
