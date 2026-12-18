CREATE DATABASE IF NOT EXISTS `menu_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `menu_db`;

CREATE TABLE IF NOT EXISTS `categories` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_categories_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `price` DECIMAL(12, 2) NOT NULL,
  `description` VARCHAR(255) NULL,
  `image_url` VARCHAR(255) NULL,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `category_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_menu_items_category`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `categories` (`id`, `name`, `description`) VALUES
  (1, 'Cà phê', 'Các loại cà phê pha phin và pha máy'),
  (2, 'Trà sữa', 'Trà sữa truyền thống và đặc biệt'),
  (3, 'Trà trái cây', 'Trà kết hợp trái cây tươi thanh mát'),
  (4, 'Đá xay', 'Thức uống đá xay mát lạnh');

INSERT INTO `menu_items` (`id`, `name`, `price`, `description`, `image_url`, `is_available`, `category_id`) VALUES
  (1, 'Cà phê sữa đá Sài Gòn', 29000.00, 'Cà phê rang xay đậm đà kết hợp sữa đặc', NULL, 1, 1),
  (2, 'Trà sữa trân châu đường đen', 45000.00, 'Trà sữa thơm béo cùng trân châu đường đen dẻo mềm', NULL, 1, 2),
  (3, 'Trà đào cam sả', 42000.00, 'Trà đen ủ lạnh kết hợp đào miếng, cam vàng và sả tươi', NULL, 1, 3),
  (4, 'Matcha Latte đá xay', 52000.00, 'Bột matcha Nhật Bản xay mịn cùng sữa tươi và kem', NULL, 1, 4);
