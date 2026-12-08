CREATE TABLE dbo.Categories
(
    CategoryId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Categories PRIMARY KEY,
    CategoryName nvarchar(100) NOT NULL,
    Description nvarchar(500) NOT NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Categories_IsActive DEFAULT (1),
    CONSTRAINT UQ_Categories_CategoryName UNIQUE (CategoryName),
    CONSTRAINT CK_Categories_CategoryName_NotBlank CHECK (LEN(LTRIM(RTRIM(CategoryName))) > 0),
    CONSTRAINT CK_Categories_Description_NotBlank CHECK (LEN(LTRIM(RTRIM(Description))) > 0)
);

CREATE TABLE dbo.Products
(
    ProductId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Products PRIMARY KEY,
    ProductName nvarchar(150) NOT NULL,
    Description nvarchar(1000) NOT NULL,
    Price decimal(18,2) NOT NULL,
    StockQuantity int NOT NULL CONSTRAINT DF_Products_StockQuantity DEFAULT (0),
    CategoryId int NOT NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Products_IsActive DEFAULT (1),
    CONSTRAINT CK_Products_ProductName_NotBlank CHECK (LEN(LTRIM(RTRIM(ProductName))) > 0),
    CONSTRAINT CK_Products_Description_NotBlank CHECK (LEN(LTRIM(RTRIM(Description))) > 0),
    CONSTRAINT CK_Products_Price CHECK (Price > 0),
    CONSTRAINT CK_Products_StockQuantity CHECK (StockQuantity >= 0),
    CONSTRAINT FK_Products_Categories FOREIGN KEY (CategoryId)
        REFERENCES dbo.Categories(CategoryId) ON DELETE NO ACTION
);

-- INSERT
INSERT INTO dbo.Categories (CategoryName, Description, IsActive)
VALUES (N'Accessories', N'Computer and mobile accessories', 1);

INSERT INTO dbo.Products (ProductName, Description, Price, StockQuantity, CategoryId, IsActive)
VALUES (N'Wireless Mouse', N'Ergonomic wireless mouse', 29.99, 10,
        (SELECT CategoryId FROM dbo.Categories WHERE CategoryName = N'Accessories'), 1);

-- UPDATE
UPDATE dbo.Products SET Price = 34.99 WHERE ProductName = N'Wireless Mouse';

-- DELETE (remove products before their category because of the foreign key)
DELETE FROM dbo.Products WHERE ProductName = N'Wireless Mouse';
DELETE FROM dbo.Categories WHERE CategoryName = N'Accessories';

-- SELECT, INNER JOIN (only products with a matching category)
SELECT p.ProductId, p.ProductName, p.Price, c.CategoryName
FROM dbo.Products AS p
INNER JOIN dbo.Categories AS c ON c.CategoryId = p.CategoryId;

-- LEFT JOIN (include categories even when they have no products)
SELECT c.CategoryId, c.CategoryName, p.ProductId, p.ProductName
FROM dbo.Categories AS c
LEFT JOIN dbo.Products AS p ON p.CategoryId = c.CategoryId
ORDER BY c.CategoryName, p.ProductName;
