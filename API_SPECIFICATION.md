# ERP 系统 - 前端接口规范手册 (API Specification)

**版本**: 1.0.0  
**状态**: 草案 (待后端实现)  
**日期**: 2026-01-20

## 1. 通用约定

- **Base URL**: `http://api.erp.internal/v1` (示例)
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
      "createTime": "2026-01-01 12:00:00"
    }
  }
  ```

### 2.2 创建子账户
- **接口**: `POST /account/children`
- **描述**: 由高权限账户创建低权限账户。
- **权限约束**:
  - `admin` (管理员) 可创建 `manager` (店长) 和 `employee` (普通员工)。
  - `manager` (店长) 仅可创建 `employee` (普通员工)。
  - `employee` (普通员工) 无权访问此接口。
- **请求参数**:
  ```json
  {
    "username": "user123",  // 2~30字符
    "password": "hashed_password", 
    "role": "manager"       // 'manager' | 'employee'
  }
  ```
- **错误代码**:
  - `403`: 权限不足（如店长尝试创建管理员）。
  - `409`: 账户名已存在。

### 2.3 获取子账户列表
- **接口**: `GET /account/children`
- **描述**: 获取当前账户有权查看的下属账户列表。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": [
      {
        "id": 1002,
        "username": "shop_manager_01",
        "role": "manager",
        "createTime": "2026-01-10 10:00:00"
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
