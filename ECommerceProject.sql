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

-- Customer identity tables used by the ASP.NET Core Identity API.
CREATE TABLE dbo.Users
(
    Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
    UserName nvarchar(256) NULL,
    NormalizedUserName nvarchar(256) NULL,
    Email nvarchar(256) NULL,
    NormalizedEmail nvarchar(256) NULL,
    EmailConfirmed bit NOT NULL,
    PasswordHash nvarchar(max) NULL,
    SecurityStamp nvarchar(max) NULL,
    ConcurrencyStamp nvarchar(max) NULL,
    PhoneNumber nvarchar(max) NULL,
    PhoneNumberConfirmed bit NOT NULL,
    TwoFactorEnabled bit NOT NULL,
    LockoutEnd datetimeoffset NULL,
    LockoutEnabled bit NOT NULL,
    AccessFailedCount int NOT NULL
);

CREATE UNIQUE INDEX IX_Users_NormalizedUserName
    ON dbo.Users(NormalizedUserName)
    WHERE NormalizedUserName IS NOT NULL;
CREATE INDEX IX_Users_NormalizedEmail ON dbo.Users(NormalizedEmail);

-- Identity roles support administrator-only order fulfillment updates.
CREATE TABLE dbo.AspNetRoles
(
    Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_AspNetRoles PRIMARY KEY,
    Name nvarchar(256) NULL,
    NormalizedName nvarchar(256) NULL,
    ConcurrencyStamp nvarchar(max) NULL
);
CREATE UNIQUE INDEX RoleNameIndex ON dbo.AspNetRoles(NormalizedName)
    WHERE NormalizedName IS NOT NULL;

CREATE TABLE dbo.AspNetRoleClaims
(
    Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_AspNetRoleClaims PRIMARY KEY,
    RoleId int NOT NULL,
    ClaimType nvarchar(max) NULL,
    ClaimValue nvarchar(max) NULL,
    CONSTRAINT FK_AspNetRoleClaims_AspNetRoles FOREIGN KEY (RoleId)
        REFERENCES dbo.AspNetRoles(Id) ON DELETE CASCADE
);

CREATE TABLE dbo.AspNetUserRoles
(
    UserId int NOT NULL,
    RoleId int NOT NULL,
    CONSTRAINT PK_AspNetUserRoles PRIMARY KEY (UserId, RoleId),
    CONSTRAINT FK_AspNetUserRoles_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users(Id) ON DELETE CASCADE,
    CONSTRAINT FK_AspNetUserRoles_AspNetRoles FOREIGN KEY (RoleId)
        REFERENCES dbo.AspNetRoles(Id) ON DELETE CASCADE
);
CREATE INDEX IX_AspNetRoleClaims_RoleId ON dbo.AspNetRoleClaims(RoleId);
CREATE INDEX IX_AspNetUserRoles_RoleId ON dbo.AspNetUserRoles(RoleId);

CREATE TABLE dbo.AspNetUserClaims
(
    Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_AspNetUserClaims PRIMARY KEY,
    UserId int NOT NULL,
    ClaimType nvarchar(max) NULL,
    ClaimValue nvarchar(max) NULL,
    CONSTRAINT FK_AspNetUserClaims_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users(Id) ON DELETE CASCADE
);

CREATE TABLE dbo.AspNetUserLogins
(
    LoginProvider nvarchar(450) NOT NULL,
    ProviderKey nvarchar(450) NOT NULL,
    ProviderDisplayName nvarchar(max) NULL,
    UserId int NOT NULL,
    CONSTRAINT PK_AspNetUserLogins PRIMARY KEY (LoginProvider, ProviderKey),
    CONSTRAINT FK_AspNetUserLogins_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users(Id) ON DELETE CASCADE
);

CREATE TABLE dbo.AspNetUserTokens
(
    UserId int NOT NULL,
    LoginProvider nvarchar(450) NOT NULL,
    Name nvarchar(450) NOT NULL,
    Value nvarchar(max) NULL,
    CONSTRAINT PK_AspNetUserTokens PRIMARY KEY (UserId, LoginProvider, Name),
    CONSTRAINT FK_AspNetUserTokens_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users(Id) ON DELETE CASCADE
);

CREATE TABLE dbo.Carts
(
    CartId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Carts PRIMARY KEY,
    UserId int NOT NULL,
    CONSTRAINT UQ_Carts_UserId UNIQUE (UserId),
    CONSTRAINT FK_Carts_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users(Id) ON DELETE CASCADE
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

-- Catalogue search and category/price filtering indexes.
CREATE INDEX IX_Products_ProductName ON dbo.Products(ProductName);
CREATE INDEX IX_Products_CategoryId_Price ON dbo.Products(CategoryId, Price);

-- Search, filter, sort and paginate products while joining category details.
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
WHERE p.IsActive = 1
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

-- View the signed-in user's cart with item subtotals and the cart total.
DECLARE @UserId int = 1;
SELECT u.Email, p.ProductName, ci.Quantity, p.Price AS UnitPrice,
       p.Price * ci.Quantity AS Subtotal,
       SUM(p.Price * ci.Quantity) OVER (PARTITION BY c.CartId) AS CartTotal
FROM dbo.Carts AS c
INNER JOIN dbo.Users AS u ON u.Id = c.UserId
INNER JOIN dbo.CartItems AS ci ON ci.CartId = c.CartId
INNER JOIN dbo.Products AS p ON p.ProductId = ci.ProductId
WHERE c.UserId = @UserId
ORDER BY p.ProductName;

-- Customer orders, immutable order-time prices, and one simulated payment per order.
CREATE TABLE dbo.Orders
(
    OrderId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Orders PRIMARY KEY,
    UserId int NOT NULL,
    OrderDate datetimeoffset NOT NULL,
    TotalAmount decimal(18,2) NOT NULL,
    OrderStatus nvarchar(32) NOT NULL,
    DeliveryAddress nvarchar(500) NOT NULL,
    CONSTRAINT CK_Orders_TotalAmount CHECK (TotalAmount >= 0),
    CONSTRAINT FK_Orders_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users(Id) ON DELETE NO ACTION
);

CREATE TABLE dbo.OrderItems
(
    OrderItemId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_OrderItems PRIMARY KEY,
    OrderId int NOT NULL,
    ProductId int NOT NULL,
    Quantity int NOT NULL,
    UnitPrice decimal(18,2) NOT NULL,
    CONSTRAINT CK_OrderItems_Quantity CHECK (Quantity > 0),
    CONSTRAINT CK_OrderItems_UnitPrice CHECK (UnitPrice >= 0),
    CONSTRAINT FK_OrderItems_Orders FOREIGN KEY (OrderId)
        REFERENCES dbo.Orders(OrderId) ON DELETE CASCADE,
    CONSTRAINT FK_OrderItems_Products FOREIGN KEY (ProductId)
        REFERENCES dbo.Products(ProductId) ON DELETE NO ACTION
);

CREATE TABLE dbo.Payments
(
    PaymentId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Payments PRIMARY KEY,
    OrderId int NOT NULL,
    PaymentMethod nvarchar(32) NOT NULL,
    Amount decimal(18,2) NOT NULL,
    PaymentStatus nvarchar(32) NOT NULL,
    CONSTRAINT CK_Payments_Amount CHECK (Amount >= 0),
    CONSTRAINT FK_Payments_Orders FOREIGN KEY (OrderId)
        REFERENCES dbo.Orders(OrderId) ON DELETE CASCADE
);

CREATE INDEX IX_Orders_UserId_OrderDate ON dbo.Orders(UserId, OrderDate);
CREATE UNIQUE INDEX IX_Payments_OrderId ON dbo.Payments(OrderId);

-- Transaction practice uses temporary tables and cannot alter the ecommerce data.
-- ACID: atomicity (all changes or none), consistency (constraints), isolation (concurrent changes
-- do not observe partial work), durability (committed work persists).
CREATE TABLE #DemoInventory (ProductId int PRIMARY KEY, StockQuantity int NOT NULL);
CREATE TABLE #DemoOrders (OrderId int IDENTITY PRIMARY KEY, ProductId int NOT NULL, Quantity int NOT NULL);
INSERT INTO #DemoInventory (ProductId, StockQuantity) VALUES (1, 3);

-- COMMIT keeps both the reservation and order record.
BEGIN TRANSACTION;
UPDATE #DemoInventory SET StockQuantity = StockQuantity - 1 WHERE ProductId = 1;
INSERT INTO #DemoOrders (ProductId, Quantity) VALUES (1, 1);
COMMIT TRANSACTION;

-- ROLLBACK removes all work in this transaction.
BEGIN TRANSACTION;
UPDATE #DemoInventory SET StockQuantity = StockQuantity - 1 WHERE ProductId = 1;
INSERT INTO #DemoOrders (ProductId, Quantity) VALUES (1, 1);
ROLLBACK TRANSACTION;

SELECT * FROM #DemoInventory;
SELECT * FROM #DemoOrders;
DROP TABLE #DemoOrders;
DROP TABLE #DemoInventory;
