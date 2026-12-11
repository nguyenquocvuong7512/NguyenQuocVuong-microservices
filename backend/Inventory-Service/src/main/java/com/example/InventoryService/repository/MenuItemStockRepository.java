package com.example.InventoryService.repository;

import com.example.InventoryService.entity.MenuItemStock;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MenuItemStockRepository extends JpaRepository<MenuItemStock, Long> {
    Optional<MenuItemStock> findByMenuItemId(Long menuItemId);
}
