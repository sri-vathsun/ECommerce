CREATE TABLE dbo.Users
(
    UserId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
    Name nvarchar(100) NOT NULL,
    Email nvarchar(256) NOT NULL,
    PasswordHash nvarchar(500) NOT NULL,
    Role nvarchar(20) NOT NULL,
    IsActive bit NOT NULL CONSTRAINT DF_Users_IsActive DEFAULT (1),
    CONSTRAINT UQ_Users_Email UNIQUE (Email),
    CONSTRAINT CK_Users_Role CHECK (Role IN (N'Admin', N'Customer')),
    CONSTRAINT CK_Users_Name_NotBlank CHECK (LEN(LTRIM(RTRIM(Name))) > 0),
    CONSTRAINT CK_Users_Email_NotBlank CHECK (LEN(LTRIM(RTRIM(Email))) > 0),
    CONSTRAINT CK_Users_PasswordHash_NotBlank CHECK (LEN(LTRIM(RTRIM(PasswordHash))) > 0)
);

-- Development Admin and Customer accounts are inserted by DevelopmentUserSeeder.
-- It reads credentials from user-secrets/environment and hashes them with ASP.NET PasswordHasher.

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

CREATE INDEX IX_Products_ProductName ON dbo.Products(ProductName);
CREATE INDEX IX_Products_CategoryId_Price ON dbo.Products(CategoryId, Price);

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

CREATE TABLE dbo.Carts
(
    CartId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Carts PRIMARY KEY,
    UserId int NOT NULL,
    CONSTRAINT UQ_Carts_UserId UNIQUE (UserId),
    CONSTRAINT FK_Carts_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users(UserId) ON DELETE CASCADE
);

CREATE TABLE dbo.CartItems
(
    CartId int NOT NULL,
    ProductId int NOT NULL,
    Quantity int NOT NULL,
    CONSTRAINT PK_CartItems PRIMARY KEY (CartId, ProductId),
    CONSTRAINT CK_CartItems_Quantity CHECK (Quantity > 0),
    CONSTRAINT FK_CartItems_Carts FOREIGN KEY (CartId)
        REFERENCES dbo.Carts(CartId) ON DELETE CASCADE,
    CONSTRAINT FK_CartItems_Products FOREIGN KEY (ProductId)
        REFERENCES dbo.Products(ProductId) ON DELETE NO ACTION
);

DECLARE @Keyword nvarchar(100) = N'mouse';
DECLARE @CategoryId int = NULL;
DECLARE @MinPrice decimal(18,2) = NULL;
DECLARE @MaxPrice decimal(18,2) = NULL;
DECLARE @SortBy nvarchar(10) = N'name';
DECLARE @Descending bit = 0;
DECLARE @Page int = 1;
DECLARE @PageSize int = 12;

SELECT p.ProductId, p.ProductName, p.Price, p.StockQuantity, c.CategoryName,
       COUNT_BIG(*) OVER() AS TotalCount
FROM dbo.Products AS p
INNER JOIN dbo.Categories AS c ON c.CategoryId = p.CategoryId
WHERE p.IsActive = 1 AND c.IsActive = 1
  AND (@Keyword IS NULL OR p.ProductName LIKE N'%' + @Keyword + N'%'
       OR p.Description LIKE N'%' + @Keyword + N'%')
  AND (@CategoryId IS NULL OR p.CategoryId = @CategoryId)
  AND (@MinPrice IS NULL OR p.Price >= @MinPrice)
  AND (@MaxPrice IS NULL OR p.Price <= @MaxPrice)
ORDER BY
  CASE WHEN @SortBy = N'name' AND @Descending = 0 THEN p.ProductName END ASC,
  CASE WHEN @SortBy = N'name' AND @Descending = 1 THEN p.ProductName END DESC,
  CASE WHEN @SortBy = N'price' AND @Descending = 0 THEN p.Price END ASC,
  CASE WHEN @SortBy = N'price' AND @Descending = 1 THEN p.Price END DESC,
  p.ProductId
OFFSET (@Page - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;

DECLARE @UserId int = 1;
SELECT u.Name, p.ProductName, ci.Quantity, p.Price AS UnitPrice,
       p.Price * ci.Quantity AS Subtotal,
       SUM(p.Price * ci.Quantity) OVER (PARTITION BY c.CartId) AS CartTotal
FROM dbo.Carts AS c
INNER JOIN dbo.Users AS u ON u.UserId = c.UserId
INNER JOIN dbo.CartItems AS ci ON ci.CartId = c.CartId
INNER JOIN dbo.Products AS p ON p.ProductId = ci.ProductId
WHERE c.UserId = @UserId
ORDER BY p.ProductName;
