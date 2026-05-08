-- Construction Equipment Tracking System
-- MySQL Schema — run against database: JussT

SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. Users
-- ============================================================
CREATE TABLE IF NOT EXISTS Users (
    Id          INT             NOT NULL AUTO_INCREMENT,
    GoogleId    VARCHAR(128)    NOT NULL,
    Email       VARCHAR(255)    NOT NULL,
    Name        VARCHAR(255)    NOT NULL,
    ProfilePicture VARCHAR(512) NULL,
    Role        ENUM('Admin','SiteManager','EquipmentOperator','HRStaff','SalesStaff','Pending')
                                NOT NULL DEFAULT 'Pending',
    IsApproved  TINYINT(1)      NOT NULL DEFAULT 0,
    CreatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (Id),
    UNIQUE KEY UQ_Users_GoogleId (GoogleId),
    UNIQUE KEY UQ_Users_Email    (Email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2. ConstructionSites
-- ============================================================
CREATE TABLE IF NOT EXISTS ConstructionSites (
    Id          INT             NOT NULL AUTO_INCREMENT,
    Name        VARCHAR(255)    NOT NULL,
    Address     VARCHAR(512)    NOT NULL,
    Latitude    DECIMAL(10,7)   NOT NULL DEFAULT 0,
    Longitude   DECIMAL(10,7)   NOT NULL DEFAULT 0,
    Boundary    JSON            NULL     COMMENT 'Array of {lat,lng} forming the site polygon',
    Status      ENUM('Active','Completed','OnHold') NOT NULL DEFAULT 'Active',
    StartDate   DATE            NOT NULL,
    EndDate     DATE            NULL,
    PRIMARY KEY (Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. Equipment
-- ============================================================
CREATE TABLE IF NOT EXISTS Equipment (
    Id              INT             NOT NULL AUTO_INCREMENT,
    EquipmentCode   VARCHAR(50)     NOT NULL,
    Type            VARCHAR(100)    NOT NULL  COMMENT 'Excavator, Crane, Bulldozer, etc.',
    Model           VARCHAR(255)    NOT NULL,
    SerialNumber    VARCHAR(100)    NOT NULL,
    Status          ENUM('Available','InUse','Maintenance','Retired')
                                    NOT NULL DEFAULT 'Available',
    CurrentLatitude  DECIMAL(10,7)  NULL,
    CurrentLongitude DECIMAL(10,7)  NULL,
    CurrentSiteId   INT             NULL,
    CreatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (Id),
    UNIQUE KEY UQ_Equipment_Code         (EquipmentCode),
    UNIQUE KEY UQ_Equipment_SerialNumber (SerialNumber),
    CONSTRAINT FK_Equipment_Site
        FOREIGN KEY (CurrentSiteId) REFERENCES ConstructionSites(Id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 4. Employees
-- ============================================================
CREATE TABLE IF NOT EXISTS Employees (
    Id              INT             NOT NULL AUTO_INCREMENT,
    UserId          INT             NULL      COMMENT 'Linked system user (optional)',
    EmployeeCode    VARCHAR(50)     NOT NULL,
    FirstName       VARCHAR(100)    NOT NULL,
    LastName        VARCHAR(100)    NOT NULL,
    Position        VARCHAR(100)    NOT NULL,
    Department      VARCHAR(100)    NOT NULL,
    PhoneNumber     VARCHAR(30)     NULL,
    HireDate        DATE            NOT NULL,
    Status          ENUM('Active','Inactive','OnLeave') NOT NULL DEFAULT 'Active',
    PRIMARY KEY (Id),
    UNIQUE KEY UQ_Employees_Code   (EmployeeCode),
    UNIQUE KEY UQ_Employees_UserId (UserId),
    CONSTRAINT FK_Employees_User
        FOREIGN KEY (UserId) REFERENCES Users(Id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 5. SiteAssignments
-- ============================================================
CREATE TABLE IF NOT EXISTS SiteAssignments (
    Id              INT             NOT NULL AUTO_INCREMENT,
    EquipmentId     INT             NOT NULL,
    SiteId          INT             NOT NULL,
    AssignedById    INT             NOT NULL,
    StartDate       DATE            NOT NULL,
    EndDate         DATE            NULL,
    Notes           TEXT            NULL,
    PRIMARY KEY (Id),
    CONSTRAINT FK_SiteAssignment_Equipment
        FOREIGN KEY (EquipmentId) REFERENCES Equipment(Id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT FK_SiteAssignment_Site
        FOREIGN KEY (SiteId) REFERENCES ConstructionSites(Id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT FK_SiteAssignment_AssignedBy
        FOREIGN KEY (AssignedById) REFERENCES Users(Id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 6. InventoryItems
-- ============================================================
CREATE TABLE IF NOT EXISTS InventoryItems (
    Id              INT             NOT NULL AUTO_INCREMENT,
    Name            VARCHAR(255)    NOT NULL,
    Category        ENUM('Parts','Fuel','Supplies','Tools') NOT NULL DEFAULT 'Supplies',
    SKU             VARCHAR(100)    NOT NULL,
    Quantity        DECIMAL(12,3)   NOT NULL DEFAULT 0,
    Unit            VARCHAR(30)     NOT NULL DEFAULT 'pcs',
    MinimumQuantity DECIMAL(12,3)   NOT NULL DEFAULT 0,
    UnitCost        DECIMAL(12,2)   NOT NULL DEFAULT 0,
    SiteId          INT             NULL,
    EquipmentId     INT             NULL,
    CreatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (Id),
    UNIQUE KEY UQ_Inventory_SKU (SKU),
    CONSTRAINT FK_Inventory_Site
        FOREIGN KEY (SiteId) REFERENCES ConstructionSites(Id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT FK_Inventory_Equipment
        FOREIGN KEY (EquipmentId) REFERENCES Equipment(Id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 7. KeyCheckouts
-- ============================================================
CREATE TABLE IF NOT EXISTS KeyCheckouts (
    Id              INT             NOT NULL AUTO_INCREMENT,
    EquipmentId     INT             NOT NULL,
    CheckedOutById  INT             NOT NULL,
    SiteId          INT             NOT NULL,
    CheckoutTime    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ReturnTime      DATETIME        NULL,
    Notes           TEXT            NULL,
    PRIMARY KEY (Id),
    CONSTRAINT FK_Checkout_Equipment
        FOREIGN KEY (EquipmentId) REFERENCES Equipment(Id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT FK_Checkout_User
        FOREIGN KEY (CheckedOutById) REFERENCES Users(Id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT FK_Checkout_Site
        FOREIGN KEY (SiteId) REFERENCES ConstructionSites(Id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 8. SalesTransactions
-- ============================================================
CREATE TABLE IF NOT EXISTS SalesTransactions (
    Id              INT             NOT NULL AUTO_INCREMENT,
    EquipmentId     INT             NOT NULL,
    TransactionType ENUM('Rental','Sale') NOT NULL DEFAULT 'Rental',
    ClientName      VARCHAR(255)    NOT NULL,
    ClientContact   VARCHAR(255)    NOT NULL,
    StartDate       DATE            NOT NULL,
    EndDate         DATE            NULL,
    TotalAmount     DECIMAL(14,2)   NOT NULL DEFAULT 0,
    Status          ENUM('Pending','Active','Completed','Cancelled') NOT NULL DEFAULT 'Pending',
    CreatedById     INT             NOT NULL,
    CreatedAt       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (Id),
    CONSTRAINT FK_Sales_Equipment
        FOREIGN KEY (EquipmentId) REFERENCES Equipment(Id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT FK_Sales_CreatedBy
        FOREIGN KEY (CreatedById) REFERENCES Users(Id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 9. AuditLogs
-- ============================================================
CREATE TABLE IF NOT EXISTS AuditLogs (
    Id          INT             NOT NULL AUTO_INCREMENT,
    UserId      INT             NULL      COMMENT 'SET NULL on user delete to preserve history',
    Action      VARCHAR(100)    NOT NULL  COMMENT 'e.g. Login, CreateEquipment, CheckoutKey',
    EntityType  VARCHAR(100)    NULL      COMMENT 'e.g. Equipment, SiteAssignment',
    EntityId    INT             NULL,
    OldValues   JSON            NULL,
    NewValues   JSON            NULL,
    Timestamp   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    IpAddress   VARCHAR(45)     NULL,
    PRIMARY KEY (Id),
    CONSTRAINT FK_AuditLog_User
        FOREIGN KEY (UserId) REFERENCES Users(Id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
