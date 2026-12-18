IF DB_ID('payment_db') IS NULL
BEGIN
    CREATE DATABASE payment_db;
END
GO

USE payment_db;
GO

IF OBJECT_ID('dbo.payments', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.payments (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        order_id BIGINT NOT NULL,
        customer_id BIGINT NULL,
        amount DECIMAL(18,2) NOT NULL,
        payment_method VARCHAR(30) NOT NULL,
        status VARCHAR(30) NOT NULL,
        paid_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
    );
END
GO
