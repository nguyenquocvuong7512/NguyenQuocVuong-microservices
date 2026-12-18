CREATE DATABASE IF NOT EXISTS inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventory_db;

CREATE TABLE IF NOT EXISTS menu_item_stock (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    menu_item_id BIGINT NOT NULL UNIQUE,
    item_name VARCHAR(255),
    stock_quantity INT NOT NULL
);

CREATE TABLE IF NOT EXISTS processed_orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(255) NOT NULL UNIQUE,
    processed_at DATETIME(6)
);

-- Dữ liệu mẫu tồn kho ban đầu
INSERT INTO menu_item_stock (menu_item_id, item_name, stock_quantity) VALUES
(1, 'Cà phê sữa đá', 50),
(2, 'Trà sữa Oolong nướng', 40),
(3, 'Matcha Latte', 30),
(4, 'Trà đào cam sả', 8)
ON DUPLICATE KEY UPDATE item_name = VALUES(item_name), stock_quantity = VALUES(stock_quantity);
