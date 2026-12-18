CREATE DATABASE IF NOT EXISTS customer_db;
USE customer_db;

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    points INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS processed_payments (
    payment_id BIGINT PRIMARY KEY,
    processed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO customers (full_name, phone, points)
VALUES
    ('Nguyễn Quốc Vương', '0901234567', 25),
    ('Trần Minh Anh', '0912345678', 10),
    ('Lê Thảo Vy', '0987654321', 50)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);
