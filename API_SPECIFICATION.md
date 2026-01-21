# ERP 系统 - 前端接口规范手册 (API Specification)

**版本**: 1.0.0  
**状态**: 草案 (待后端实现)  
**日期**: 2026-01-20

## 1. 通用约定

- **Base URL**: `http://127.0.0.1:8000/v1` (示例)
- **Content-Type**: `application/json`
- **认证方式**: 需在 Header 中携带 `Authorization: Bearer <Token>` (后续登录模块实现后完善)
- **统一响应格式**:
  ```json
  {
    "code": 200,      // 200 或 20000 表示成功
    "message": "success",
    "data": {}        // 业务数据
  }
  ```

---

## 2. 账户管理模块 (Account Module)

### 2.0 账户登录
- **接口**: `POST /account/login`
- **描述**: 身份校验并获取 JWT Token。后端系统在登录成功后，会自动在 `account_logs` 表中记录本次登录的时间、IP 及设备信息。
- **请求参数**:
  ```json
  {
    "username": "admin",
    "password": "your_password"
  }
  ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": {
      "token": "eyJhbG..",
      "user": {
        "username": "admin",
        "role": "admin",
        "avatar": ""
      }
    }
  }
  ```

### 2.1 获取个人信息
- **接口**: `GET /account/profile`
- **描述**: 获取当前登录账户的详细信息。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": {
      "id": 1001,
      "username": "admin_user",
      "role": "admin", // 'admin' | 'manager' | 'employee'
      "createTime": "2026-01-01 12:00:00",
      "storeName": "旗舰店"
    }
  }
  ```

### 2.2 创建子账户 (商业开户)
- **接口**: `POST /account/children`
- **描述**: 由高权限账户创建低权限账户。
- **权限约束 (RBAC)**:
  - `admin` (管理员) 可创建 `manager` (店长) 和 `employee` (普通员工)。
  - `manager` (店长) 仅可创建 `employee` (普通员工)。
  - `employee` (普通员工) 无权访问此接口。
- **请求参数**:
  ```json
  {
    "username": "user123",  // 2~30字符
    "password": "complex_password", 
    "role": "manager"       // 'manager' | 'employee'
  }
  ```
- **异常响应**:
  - `401`: Token 过期或无效。
  - `403`: 越权操作（如店长尝试创建管理员）。
  - `409`: 账户名冲突。
  - `422`: 校验失败（密码强度不足等）。

### 2.3 获取子账户列表
- **接口**: `GET /account/children`
- **描述**: 获取当前账户下属的账户列表（自动根据 Token 角色过滤）。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": [
      {
        "id": 1002,
        "username": "shop_manager_01",
        "role": "manager",
        "createTime": "2026-01-10 10:00:00",
        "status": "active"
      }
    ]
  }
  ```

### 2.4 获取账户登录日志
- **接口**: `GET /account/login-logs`
- **描述**: 获取当前登录账户的历史登录记录。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": [
      {
        "id": 1,
        "loginTime": "2026-01-20 15:30:00",
        "ip": "127.0.0.1",
        "userAgent": "Mozilla/5.0..."
      },
      {
        "id": 2,
        "loginTime": "2026-01-21 09:00:00",
        "ip": "192.168.1.100",
        "userAgent": "Mozilla/5.0..."
      }
    ]
  }
  ```

---

## 3. 商品系统 (Goods Module)

### 3.1 获取商品列表 (示例: 茶)
- **接口**: `GET /goods/tea`
- **参数**:
  - `page`: 1
  - `pageSize`: 20
  - `name`: (可选) 模糊搜索
- **响应数据**:
  ```json
  {
    "code": 200,
    "data": [
      {
        "id": 1,
        "name": "西湖龙井",
        "price": 299.00,
        "stock": 50
      }
    ]
  }
  ```

### 3.2 新增商品词条
- **接口**: `POST /goods/tea`
- **请求参数**:
  ```json
  {
    "name": "碧螺春",
    "price": 158.00,
    "stock": 100
  }
  ```

---

## 4. 后端开发注意事项

1. **安全性**: 接口需进行严格的角色权限逻辑判断，不仅仅依靠前端屏蔽菜单。
2. **硬编码**: 系统初始超级管理员（`admin`）账户建议通过数据库初始化或后端配置文件创建，不开放外部注册。
3. **加载优化**: 列表接口建议预留分页参数，防止数据量大时响应缓慢。
4. **日志记录**: `account_logs` 表建议包含 `userId`, `loginTime`, `ip`, `userAgent` 字段。登录成功时必须向该表插入记录。
