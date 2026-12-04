package com.example.MenuService.service;

import com.example.MenuService.entity.Category;
import com.example.MenuService.entity.MenuItem;
import com.example.MenuService.repository.CategoryRepository;
import com.example.MenuService.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MenuItemService {

    private final MenuItemRepository menuItemRepository;
    private final CategoryRepository categoryRepository;

    public MenuItemService(MenuItemRepository menuItemRepository, CategoryRepository categoryRepository) {
        this.menuItemRepository = menuItemRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<MenuItem> getAll() {
        return menuItemRepository.findAll();
    }

    public MenuItem getById(Long id) {
        return menuItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy món ID: " + id));
    }

    public List<MenuItem> getByCategoryId(Long categoryId) {
        return menuItemRepository.findByCategoryId(categoryId);
    }

    public MenuItem create(MenuItem item) {
        if (item.getCategory() != null && item.getCategory().getId() != null) {
            Long catId = item.getCategory().getId();
            Category category = categoryRepository.findById(catId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Không tìm thấy danh mục ID: " + catId));
            item.setCategory(category);
        }
        return menuItemRepository.save(item);
    }

    public MenuItem update(Long id, MenuItem details) {
        MenuItem existing = getById(id);
        existing.setName(details.getName());
        existing.setPrice(details.getPrice());
        existing.setDescription(details.getDescription());
        existing.setImageUrl(details.getImageUrl());
        if (details.getIsAvailable() != null) {
            existing.setIsAvailable(details.getIsAvailable());
        }
        if (details.getCategory() != null && details.getCategory().getId() != null) {
            Long catId = details.getCategory().getId();
            Category category = categoryRepository.findById(catId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Không tìm thấy danh mục ID: " + catId));
            existing.setCategory(category);
        }
        return menuItemRepository.save(existing);
    }

    public void delete(Long id) {
        MenuItem existing = getById(id);
        menuItemRepository.delete(existing);
    }
}
