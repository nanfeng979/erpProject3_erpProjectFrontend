# ERP 系统 - 前端接口规范手册 (API Specification)

> **前端交互约定：**
>
> 商品类别相关的所有新增、编辑、删除操作，前端仅在收到后端返回 `code: 200` 时才提示“操作成功”，否则必须展示后端返回的 `message` 作为错误提示，不得本地假定成功。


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

### 3.1 获取预览商品列表 (Tea 专用)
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

### 3.2 获取通用商品列表
- **接口**: `GET /goods`
- **参数**:
  - `page`: 1
  - `pageSize`: 10
  - `name`: (可选) 模糊搜索
  - `categoryId`: (可选) 类别ID筛选
  - `barcode`: (可选) 条形码精确查询
- **响应示例**:
  ```json
  {
    "code": 200,
    "total": 100,
    "data": [
      {
        "id": 101,
        "name": "极品红茶",
        "categoryId": 3,
        "categoryName": "红茶",
        "price": 388,
        "stock": 20,
        "creator": "admin",
        "createTime": "..."
      }
    ]
  }
  ```

### 3.3 新增商品
- **接口**: `POST /goods`
- **请求参数**:
  ```json
  {
    "name": "碧螺春",
    "categoryId": 2,
    "price": 158.00,
    "purchasePrice": 80.00,
    "stock": 100,
    "barcode": "6901234567890",
    "remark": "高档礼盒"
  }
  ```

### 3.4 编辑商品
- **接口**: `PUT /goods/{id}`
- **描述**: 修改商品属性。
- **权限**: 仅 creator、admin 或 creator 的上级。
- **请求参数**: 同新增，支持增量更新。

### 3.5 删除商品
- **接口**: `DELETE /goods/{id}`
- **权限**: 仅 creator、admin 或 creator 的上级。

### 3.6 获取商品详情
- **接口**: `GET /goods/{id}`
- **响应示例**: 同列表项，包含完整属性。

### 3.7 根据条形码增加库存 (扫码快捷操作)
- **接口**: `PATCH /goods/barcode/{barcode}/stock-increment`
- **描述**: 这是一个便捷接口。前端扫码后调用，后端根据 `barcode` 查找商品，若找到则其 `stock` 自动加 1。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": {
      "id": 101,
      "name": "极品红茶",
      "stock": 21 // 更新后的库存
    },
    "message": "库存已增加"
  }
  ```
- **异常响应**:
  - `404`: 条形码未找到。

### 3.0 商品类别管理（多级）
- **接口**: `GET /goods/category/tree`
- **描述**: 获取所有商品类别的多级树结构。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": [
      { "id": 1, "name": "茶", "children": [
        { "id": 2, "name": "绿茶", "parentId": 1, "children": [
          { "id": 5, "name": "西湖龙井", "parentId": 2 }
        ] },
        { "id": 3, "name": "红茶", "parentId": 1 }
      ] },
      { "id": 4, "name": "饮料" }
    ]
  }
  ```

- **接口**: `POST /goods/category`
- **描述**: 新增商品类别。
- **请求参数**:
  ```json
  {
    "name": "类别名称",
    "parentId": 1 // 可选，若不传则为顶级类别
  }
  ```
- **响应**:
  ```json
  { "code": 200, "data": { "id": 6, "name": "新类别", "parentId": 1 } }

  // 失败响应示例：
  { "code": 400, "message": "类别名称已存在" }
  ```

- **接口**: `PUT /goods/category/{id}`
- **描述**: 编辑商品类别。
- **请求参数**:
  ```json
  {
    "name": "新名称",
    "parentId": 1 // 可选
  }
  ```
- **响应**:
  ```json
  { "code": 200, "data": { "id": 6, "name": "新名称", "parentId": 1 } }

  // 失败响应示例：
  { "code": 404, "message": "类别不存在" }
  ```

- **接口**: `DELETE /goods/category/{id}`
- **描述**: 删除商品类别（含所有子类别）。
- **响应**:
  ```json
  { "code": 200, "message": "删除成功" }

  // 失败响应示例：
  { "code": 409, "message": "该类别下存在商品，无法删除" }
  ```

---

## 4. 客户管理模块 (Customer Module)

### 4.1 获取客户列表
- **接口**: `GET /customer/list`
- **参数**:
  - `pageNum`: 1
  - `pageSize`: 20
  - `name`: (可选) 姓名搜索
  - `phone`: (可选) 手机号搜索
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": {
      "total": 100,
      "list": [
        {
          "id": 1,
          "name": "张三",
          "phone": "13800138000",
          "address": "上海市杨浦区...",
          "remark": "大客户",
          "creator": "admin",
          "createTime": "2026-01-21 10:00:00"
        }
      ]
    }
  }
  ```

### 4.2 获取客户详情
- **接口**: `GET /customer/{id}`
- **描述**: 根据唯一 ID 获取客户详情。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": {
      "id": 1,
      "name": "张三",
      "phone": "13800138000",
      "address": "...",
      "remark": "...",
      "creator": "admin",
      "extraFields": {
        "会员等级": "金卡",
        "喜好": "绿茶"
      }
    }
  }
  ```

### 4.3 新增客户
- **接口**: `POST /customer`
- **请求参数**:
  ```json
  {
    "name": "李四",
    "phone": "13911112222", // 可选
    "address": "北京市...",  // 可选
    "remark": "...",        // 可选
    "extraFields": {}       // 可选，预留扩展
  }
  ```
- **后端操作**: 自动记录 `creator` 为当前 Token 用户，并分配唯一 ID。

### 4.4 编辑客户
- **接口**: `PUT /customer/{id}`
- **权限**: 仅 creator、admin 或 creator 的上级。
- **请求参数**: 同新增，支持增量更新。

### 4.5 删除客户
- **接口**: `DELETE /customer/{id}`
- **权限**: 仅 creator、admin 或 creator 的上级。
- **响应**: `{"code": 200, "message": "删除成功"}`

---

## 5. 收银与订单模块 (Cashier & Order Module)

### 5.1 创建订单 (结账)
- **接口**: `POST /order`
- **描述**: 收银台结账接口。后端需校验库存、减少库存、记录创建者(收银员)、生成订单记录。
- **请求参数**:
  ```json
  {
    "items": [
      {
        "goodsId": 101,
        "name": "西湖龙井",
        "price": 299.00,
        "quantity": 2
      }
    ],
    "totalAmount": 598.00, // 前端计算总价，后端需二次校验
    "payMethod": "wechat", // 'wechat' | 'alipay' | 'cash' | 'other'
    "customerId": 1002,    // 可选，会员ID
    "remark": "无需发票"   // 可选
  }
  ```
- **后端逻辑要点**:
  1. **库存校验**: 遍历 items，检查对应 goodsId 的 stock 是否足够。不足则返回 `409` 及具体商品错误信息。
  2. **价格校验**: (可选) 校验 `totalAmount` 是否与单价*数量总和匹配（允许微小浮动或以前端为准，视业务策略定，建议后端重新计算并以 calculatedAmount 为准或校验差异）。
  3. **扣减库存**: 数据库原子操作减少库存。
  4. **记录创建者**: 从 Token 获取当前操作员 ID，记录为订单 `creator`。
  5. **生成订单**: 插入 `orders` 表和 `order_items` 表。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": {
      "orderId": "ORD202601220001",
      "createTime": "2026-01-22 14:30:00"
    },
    "message": "结账成功"
  }
  ```

### 5.2 获取订单列表
- **接口**: `GET /order/list`
- **参数**:
  - `status`: 'completed' | 'void' (必填，区分正常与废弃)
  - `orderId`: (可选) 订单号模糊搜索
  - `customerName`: (可选) 客户名搜索
  - `pageNum`: 1
  - `pageSize`: 20
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": {
      "total": 50,
      "list": [
        {
          "orderId": "ORD202601220001",
          "totalAmount": 299.00,
          "payMethod": "wechat",
          "status": "completed",
          "customerName": "张三",
          "createTime": "2026-01-22 14:30:00",
          "creator": "admin",
          "remark": "..."
        }
      ]
    }
  }
  ```

### 5.3 获取订单详情
- **接口**: `GET /order/{orderId}`
- **描述**: 获取订单基础信息及商品明细。
- **响应示例**:
  ```json
  {
    "code": 200,
    "data": {
      "orderId": "ORD202601220001",
      "items": [
        { "name": "西湖龙井", "price": 299, "quantity": 1 }
      ],
      "totalAmount": 299,
      "status": "completed",
      "creator": "admin",
      "createTime": "..."
    }
  }
  ```

### 5.4 废弃订单
- **接口**: `POST /order/{orderId}/void`
- **权限**: 仅 `admin` 或订单原 `creator` 可操作。
- **描述**: 将订单状态置为 `void`，同时**必须回滚（增加）对应商品的库存**。
- **响应**: `{"code": 200, "message": "订单已废弃"}`

### 5.5 导出订单
- **接口**: `GET /order/export`
- **描述**: 根据过滤条件导出符合规则的所有订单数据（Excel格式）。
- **参数**:
  - `startDate`: (可选) 开始日期 YYYY-MM-DD
  - `endDate`: (可选) 结束日期 YYYY-MM-DD
  - `customerId`: (可选) 客户ID
  - `status`: (可选) 订单状态，默认导出所有非废弃订单
- **响应**: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (二进制流)


---

## 6. 后端开发注意事项

1. **库存回滚**: 废弃订单时，务必自动将原订单内的商品数量加回库存。
2. **安全性**: 接口需进行严格的角色权限逻辑判断，不仅仅依靠前端屏蔽菜单。
2. **客户权限细则**: 客户的 `creator` 必须在创建时由后端根据 Token 记录。编辑/删除客户时，需校验：
   - 当前用户是 `creator`。
   - 或当前用户是 `admin`。
   - 或当前用户是 `creator` 的上级。
   如果不满足，返回 `403`。
3. **硬编码**: 系统初始超级管理员（`admin`）账户建议通过数据库初始化或后端配置文件创建，不开放外部注册。
4. **加载优化**: 列表接口建议预留分页参数，防止数据量大时响应缓慢。
5. **日志记录**: `account_logs` 表建议包含 `userId`, `loginTime`, `ip`, `userAgent` 字段。登录成功时必须向该表插入记录。
