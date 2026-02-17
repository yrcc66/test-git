# Project 项目管理系统

## 📋 项目简介

这是一个基于 Web 的项目管理系统，采用前后端分离架构，实现了用户管理、项目管理、任务管理等核心功能。系统支持基于角色的访问控制（RBAC），能够自动计算项目进度，并提供了完整的数据持久化方案。

## 🏗️ 技术架构

### 技术栈

| 类型 | 技术 | 版本 | 说明 |
|------|------|------|------|
| **后端框架** | Express.js | ^4.22.1 | Web 应用框架 |
| **运行环境** | Node.js | - | JavaScript 运行时 |
| **数据库** | Microsoft SQL Server | - | 关系型数据库 |
| **数据库驱动** | mssql | ^12.2.0 | SQL Server Node.js 驱动 |
| **跨域支持** | cors | ^2.8.6 | CORS 跨域资源共享 |
| **会话管理** | express-session | ^1.19.0 | Session 会话管理 |
| **请求解析** | body-parser | ^2.2.2 | HTTP 请求体解析 |
| **前端框架** | Vue.js | v3.5.27 | 渐进式 JavaScript 框架 |
| **构建工具** | Vite | - | 下一代前端构建工具 |
| **UI 组件库** | Element Plus | - | Vue 3 组件库 |

### 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                         前端层 (Vue.js)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  登录     │  │  注册     │  │  仪表盘   │  │  用户管理  │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
│  ┌──────────┐  ┌──────────┐                                  │
│  │  项目管理  │  │  任务管理  │                                  │
│  └──────────┘  └──────────┘                                  │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP / REST API
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    后端层 (Express.js)                        │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  中间件层 (CORS, Session, Body Parser)                  │  │
│  └────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  路由层                                                 │  │
│  │  /api/login, /api/register, /api/users, /api/projects  │  │
│  │  /api/tasks, /api/project-members                      │  │
│  └────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  业务逻辑层                                             │  │
│  │  用户认证, 权限验证, 进度计算, 事务处理                  │  │
│  └────────────────────────────────────────────────────────┘  │
└───────────────────────┬─────────────────────────────────────┘
                        │ mssql
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                  数据层 (SQL Server)                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  Users   │  │ Projects │  │   Tasks  │  │ Project- │      │
│  │  用户表    │  │  项目表    │  │  任务表    │  │  Members  │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
└─────────────────────────────────────────────────────────────┘
```

## 📂 项目结构

```
Project/
├── backend/                        # 后端服务目录
│   ├── server.js                  # 核心服务器入口文件
│   ├── db.js                      # 数据库连接配置
│   ├── package.json               # 后端依赖配置
│   ├── package-lock.json          # 依赖锁定文件
│   └── dist/                      # 前端构建产物
│       ├── index.html             # 前端入口页面
│       └── assets/                # 打包后的资源文件
├── init.sql                       # 数据库初始化脚本
└── 运行流程.docx                  # 项目运行流程文档
```

## 🗄️ 数据库设计

### 数据表结构

#### Users - 用户表
| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 用户ID，主键，自增 |
| username | VARCHAR(50) | 用户名，唯一 |
| password | VARCHAR(255) | 密码（应加密存储） |
| name | VARCHAR(100) | 真实姓名 |
| gender | VARCHAR(10) | 性别 |
| role | VARCHAR(20) | 角色（Admin/Member） |
| phone | VARCHAR(20) | 联系电话 |
| email | VARCHAR(100) | 电子邮箱 |

#### Projects - 项目表
| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 项目ID，主键，自增 |
| name | VARCHAR(200) | 项目名称 |
| description | TEXT | 项目描述 |
| status | VARCHAR(50) | 项目状态 |
| manager_id | INT | 项目经理ID，外键 |

#### Tasks - 任务表
| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 任务ID，主键，自增 |
| project_id | INT | 所属项目ID，外键 |
| title | VARCHAR(200) | 任务标题 |
| is_completed | BIT | 是否完成 |

#### ProjectMembers - 项目成员关联表
| 字段名 | 类型 | 说明 |
|--------|------|------|
| project_id | INT | 项目ID，外键，联合主键 |
| user_id | INT | 用户ID，外键，联合主键 |

### 默认数据

系统初始化时会创建一个默认管理员账号：

- **账号**: `admin`
- **密码**: `admin123`
- **角色**: `Admin`

## 🔌 API 接口文档

### 基础配置

- **服务地址**: `http://localhost:3000`
- **端口**: 3000（可通过环境变量 `PORT` 配置）
- **跨域源**: `http://localhost:5173`
- **Session 有效期**: 1 天（86400000 毫秒）

### 用户认证接口

#### POST /api/login
用户登录

**请求体**:
```json
{
  "username": "string",
  "password": "string"
}
```

**响应**:
- 成功: 返回用户信息，建立 Session
- 失败: 返回 401 错误

#### POST /api/register
用户注册（默认 Member 角色）

**请求体**:
```json
{
  "username": "string",
  "password": "string",
  "name": "string",
  "gender": "string",
  "phone": "string",
  "email": "string"
}
```

### 用户管理接口（Admin 权限）

#### GET /api/users
获取所有用户列表

**响应**:
```json
[
  {
    "id": 1,
    "username": "admin",
    "name": "管理员",
    "role": "Admin",
    ...
  }
]
```

#### POST /api/users
创建新用户（仅 Admin）

**请求体**: 同注册接口

#### PUT /api/users/:id
更新用户信息（仅 Admin）

**请求体**:
```json
{
  "name": "string",
  "gender": "string",
  "phone": "string",
  "email": "string"
}
```

#### DELETE /api/users/:id
删除用户（仅 Admin，admin 账号受保护）

### 项目管理接口

#### GET /api/projects
获取项目列表

**特性**:
- 自动计算项目进度百分比（基于任务完成情况）
- 根据 Session 中的用户角色过滤项目
- Admin 查看所有项目，Member 仅查看参与或负责的项目

**响应**:
```json
[
  {
    "id": 1,
    "name": "项目名称",
    "description": "项目描述",
    "status": "进行中",
    "manager_id": 1,
    "manager_name": "项目经理姓名",
    "progress": 75,
    "member_ids": [1, 2, 3]
  }
]
```

#### POST /api/projects
创建新项目

**请求体**:
```json
{
  "name": "string",
  "description": "string",
  "status": "string",
  "manager_id": number,
  "member_ids": [number, number, ...]
}
```

#### PUT /api/projects/:id
更新项目信息

#### DELETE /api/projects/:id
删除项目

### 任务管理接口

#### GET /api/tasks/:projectId
获取指定项目的任务列表

**响应**:
```json
[
  {
    "id": 1,
    "project_id": 1,
    "title": "任务标题",
    "is_completed": false
  }
]
```

#### POST /api/tasks
创建新任务

**请求体**:
```json
{
  "project_id": number,
  "title": "string"
}
```

#### POST /api/tasks/toggle
切换任务完成状态

**请求体**:
```json
{
  "task_id": number,
  "is_completed": boolean
}
```

#### DELETE /api/tasks/:id
删除任务

### 项目成员管理接口

#### GET /api/project-members/:projectId
获取项目的成员ID列表

**响应**:
```json
[1, 2, 3, 4]
```

#### POST /api/project-members
更新项目成员（使用事务处理）

**请求体**:
```json
{
  "project_id": number,
  "member_ids": [number, number, ...]
}
```

## 🔒 权限控制

### 角色定义

| 角色 | 权限范围 |
|------|----------|
| **Admin** | - 管理所有用户（增删改查）<br>- 管理所有项目<br>- 查看所有项目任务<br>- 管理项目成员 |
| **Member** | - 仅查看自己参与或负责的项目<br>- 创建和管理任务<br>- 查看项目进度 |

### 权限验证逻辑

1. 用户登录后，Session 中存储 `user` 对象（包含 role 信息）
2. 在访问受保护接口时，检查 Session 是否存在
3. 根据用户角色过滤数据返回范围
4. 部分操作（如用户管理）限制仅 Admin 访问

## 🚀 快速开始

### 环境准备

1. **Node.js** (建议 v14+)
2. **Microsoft SQL Server**
3. **现代浏览器** (Chrome, Firefox, Edge, Safari)

### 数据库初始化

```bash
# 在 SQL Server 中执行初始化脚本
sqlcmd -S localhost -U sa -P 123456 -i init.sql
```

或者使用 SQL Server Management Studio (SSMS) 打开并执行 `init.sql` 文件。

### 后端安装与运行

```bash
# 进入后端目录
cd Project/backend

# 安装依赖
npm install

# 启动服务
node server.js

# 服务将在 http://localhost:3000 启动
```

### 前端访问

**开发环境**:
```
http://localhost:5173
```

**生产环境**:
```
http://localhost:3000
```

前端构建产物已打包在 `backend/dist` 目录，由 Express 统一托管。

## 📊 核心功能

### 1. 用户管理
- ✅ 用户注册
- ✅ 用户登录
- ✅ 查看用户列表
- ✅ 创建/编辑/删除用户（Admin）
- ✅ 用户信息完整性验证

### 2. 项目管理
- ✅ 项目创建与编辑
- ✅ 项目列表查看
- ✅ 项目状态跟踪
- ✅ 项目经理分配
- ✅ 项目成员管理
- ✅ 自动进度计算

### 3. 任务管理
- ✅ 任务创建
- ✅ 任务列表查看
- ✅ 任务状态切换（完成/未完成）
- ✅ 任务删除
- ✅ 项目进度实时更新

### 4. 权限管理
- ✅ 基于角色的访问控制（RBAC）
- ✅ 数据范围隔离
- ✅ 会话管理
- ✅ 账号保护

## 🔐 安全特性

| 安全措施 | 实现方式 |
|----------|----------|
| **跨域保护** | CORS 配置仅允许指定源访问 |
| **会话管理** | express-session + Cookie 有效期控制 |
| **SQL 注入防护** | 使用参数化查询（`@parameter` 语法） |
| **权限控制** | 基于 Session 的角色验证 |
| **账号保护** | 禁止删除 admin 账号 |
| **请求体解析** | body-parser 中间件验证 |

## 📝 业务流程

### 1. 用户注册/登录流程
```
用户访问系统
  ↓
检查 Session 是否存在
  ↓
未登录 → 跳转登录页
  ↓
输入用户名密码
  ↓
验证通过 → 建立 Session
  ↓
跳转至仪表盘
```

### 2. 项目管理流程
```
Admin 创建项目
  ↓
设置项目信息（名称、描述、状态）
  ↓
指定项目经理
  ↓
添加项目成员
  ↓
成员查看项目列表
  ↓
为项目添加任务
  ↓
标记任务完成状态
  ↓
系统自动计算项目进度
```

### 3. 数据访问流程
```
用户发起请求
  ↓
Session 验证
  ↓
获取用户角色
  ↓
根据角色过滤数据
  ↓
返回过滤后的结果
```

## 🌟 项目特点

- ✅ **完整的 RBAC 权限系统** - Admin/Member 角色分离
- ✅ **自动进度计算** - 基于任务完成状态实时计算
- ✅ **事务处理** - 项目成员批量更新使用数据库事务
- ✅ **SPA 单页应用** - 支持页面刷新，路由友好
- ✅ **响应式设计** - 使用现代前端框架和组件库
- ✅ **参数化查询** - 防止 SQL 注入攻击
- ✅ **会话管理** - 安全的用户状态保持
- ✅ **跨域支持** - 前后端分离架构友好

## 📖 配置说明

### 数据库配置

文件位置: `backend/db.js`

```javascript
{
  user: 'sa',
  password: '123456',
  server: 'localhost',
  database: 'ProjectMgmtDB',
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
}
```

### 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| PORT | 服务端口 | 3000 |

### CORS 配置

当前允许的跨域源: `http://localhost:5173`

如需修改，请编辑 `backend/server.js` 中的 CORS 配置：

```javascript
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

## 🐛 常见问题

### 1. 无法连接数据库
- 检查 SQL Server 服务是否启动
- 确认 `db.js` 中的连接配置正确
- 验证用户名密码是否有权限访问数据库

### 2. 前端无法访问后端 API
- 确认后端服务已启动（http://localhost:3000）
- 检查 CORS 配置是否正确
- 查看浏览器控制台的网络请求错误信息

### 3. 登录后立即退出
- 检查 Session 配置
- 确认 Cookie 未被浏览器拦截
- 验证 secret 配置是否正确

## 📄 许可证

本项目仅供学习和参考使用。

## 👥 维护者

如有问题或建议，请联系项目维护团队。

---

**最后更新**: 2026年2月9日
