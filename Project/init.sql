-- 1. 创建数据库
CREATE DATABASE ProjectMgmtDB;
GO
USE ProjectMgmtDB;
GO

-- 2. 用户表
CREATE TABLE Users (
    id INT PRIMARY KEY IDENTITY(1,1),
    username NVARCHAR(50) UNIQUE NOT NULL,
    password NVARCHAR(255) NOT NULL,
    name NVARCHAR(50),
    gender NVARCHAR(10),
    role NVARCHAR(20) DEFAULT 'Member',
    phone NVARCHAR(20),
    email NVARCHAR(100)
);

-- 3. 项目表
CREATE TABLE Projects (
    id INT PRIMARY KEY IDENTITY(1,1),
    name NVARCHAR(100) NOT NULL,
    description NVARCHAR(MAX),
    status NVARCHAR(20) DEFAULT '未开启',
    manager_id INT FOREIGN KEY REFERENCES Users(id)
);

-- 4. 任务表
CREATE TABLE Tasks (
    id INT PRIMARY KEY IDENTITY(1,1),
    project_id INT FOREIGN KEY REFERENCES Projects(id) ON DELETE CASCADE,
    title NVARCHAR(200) NOT NULL,
    is_completed BIT DEFAULT 0
);

-- 5. 项目成员关联表
CREATE TABLE ProjectMembers (
    project_id INT FOREIGN KEY REFERENCES Projects(id) ON DELETE CASCADE,
    user_id INT FOREIGN KEY REFERENCES Users(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, user_id)
);

-- 6. 插入默认管理员 (账号: admin, 密码: admin123)
INSERT INTO Users (username, password, name, role) 
VALUES ('admin', 'admin123', '系统管理员', 'Admin');
GO