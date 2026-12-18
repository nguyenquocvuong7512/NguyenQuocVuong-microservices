IF DB_ID(N'order_db') IS NULL
BEGIN
    CREATE DATABASE order_db;
END
GO

USE order_db;
GO

IF OBJECT_ID(N'dbo.tables', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.tables (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        table_name NVARCHAR(50) NOT NULL UNIQUE,
        capacity INT NOT NULL DEFAULT 4,
        status NVARCHAR(20) NOT NULL DEFAULT N'AVAILABLE'
    );
END
GO

IF OBJECT_ID(N'dbo.orders', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.orders (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        order_code NVARCHAR(30) NOT NULL UNIQUE,
        table_id BIGINT NULL REFERENCES dbo.tables(id),
        order_type NVARCHAR(20) NOT NULL DEFAULT N'DINE_IN',
        customer_name NVARCHAR(100) NULL,
        total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        status NVARCHAR(20) NOT NULL DEFAULT N'PENDING',
        note NVARCHAR(255) NULL,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
END
GO

IF OBJECT_ID(N'dbo.order_items', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.order_items (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        order_id BIGINT NOT NULL REFERENCES dbo.orders(id) ON DELETE CASCADE,
        menu_item_id BIGINT NOT NULL,
        item_name NVARCHAR(150) NOT NULL,
        size NVARCHAR(10) NOT NULL DEFAULT N'M',
        sugar_level NVARCHAR(20) NULL DEFAULT N'100%',
        ice_level NVARCHAR(20) NULL DEFAULT N'100%',
        quantity INT NOT NULL DEFAULT 1,
        unit_price DECIMAL(12,2) NOT NULL,
        subtotal DECIMAL(12,2) NOT NULL
    );
END
GO

-- Dữ liệu mẫu bàn quán cà phê
IF NOT EXISTS (SELECT 1 FROM dbo.tables)
BEGIN
    INSERT INTO dbo.tables (table_name, capacity, status) VALUES
    (N'Bàn 01', 2, N'AVAILABLE'),
    (N'Bàn 02', 4, N'AVAILABLE'),
    (N'Bàn 03', 4, N'OCCUPIED'),
    (N'Bàn 04', 6, N'AVAILABLE');
END
GO
