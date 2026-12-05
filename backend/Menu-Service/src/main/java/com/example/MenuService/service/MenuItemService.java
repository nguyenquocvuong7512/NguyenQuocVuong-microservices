package com.example.MenuService.service;

import com.example.MenuService.dto.MenuItemRequest;
import com.example.MenuService.dto.MenuItemResponse;
import com.example.MenuService.entity.Category;
import com.example.MenuService.entity.MenuItem;
import com.example.MenuService.exception.ResourceNotFoundException;
import com.example.MenuService.repository.CategoryRepository;
import com.example.MenuService.repository.MenuItemRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MenuItemService {

    private final MenuItemRepository menuItemRepository;
    private final CategoryRepository categoryRepository;

    public MenuItemService(MenuItemRepository menuItemRepository, CategoryRepository categoryRepository) {
        this.menuItemRepository = menuItemRepository;
        this.categoryRepository = categoryRepository;
    }

    private MenuItemResponse toResponse(MenuItem item) {
        return new MenuItemResponse(
                item.getId(),
                item.getName(),
                item.getPrice(),
                item.getDescription(),
                item.getImageUrl(),
                item.getIsAvailable(),
                item.getCategory() != null ? item.getCategory().getId() : null,
                item.getCategory() != null ? item.getCategory().getName() : null);
    }

    private MenuItem findEntityById(Long id) {
        return menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy món ID: " + id));
    }

    public List<MenuItemResponse> getAll() {
        return menuItemRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public MenuItemResponse getById(Long id) {
        return toResponse(findEntityById(id));
    }

    public List<MenuItemResponse> getByCategoryId(Long categoryId) {
        return menuItemRepository.findByCategoryId(categoryId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public MenuItemResponse create(MenuItemRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(
                        () -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + request.categoryId()));

        MenuItem item = new MenuItem();
        item.setName(request.name());
        item.setPrice(request.price());
        item.setDescription(request.description());
        item.setImageUrl(request.imageUrl());
        item.setIsAvailable(request.isAvailable() != null ? request.isAvailable() : true);
        item.setCategory(category);

        return toResponse(menuItemRepository.save(item));
    }

    public MenuItemResponse update(Long id, MenuItemRequest request) {
        MenuItem existing = findEntityById(id);
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(
                        () -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + request.categoryId()));

        existing.setName(request.name());
        existing.setPrice(request.price());
        existing.setDescription(request.description());
        existing.setImageUrl(request.imageUrl());
        if (request.isAvailable() != null) {
            existing.setIsAvailable(request.isAvailable());
        }
        existing.setCategory(category);

        return toResponse(menuItemRepository.save(existing));
    }

    public void delete(Long id) {
        MenuItem existing = findEntityById(id);
        menuItemRepository.delete(existing);
    }
}