# 后端开发需求文档 - 商品管理模块

**日期**: 2026-01-21
**模块**: 商品管理 (Goods Management)

## 1. 数据库变动需求

### 1.1 商品表 (goods)
需新增或确认以下字段存在：
- `name` (VARCHAR): 商品名称
- `category_id` (INT): 所属类别ID (外键)
- `purchase_price` (DECIMAL): 进货价格，**可为NULL或默认-1**
- `price` (DECIMAL): 销售价格，**可为NULL或默认-1**
- `stock` (INT): 库存数量，**可为NULL或默认-1**
- `barcode` (CHAR(13)): 13位条形码，**可为NULL**，需唯一索引
- `remark` (TEXT): 商品备注
- `creator_id` (INT): 创建者账户ID
- `create_time` (DATETIME): 创建时间
- `update_time` (DATETIME): 更新时间

## 2. 接口逻辑需求

### 2.1 创建商品
- **接口**: `POST /v1/goods`
- **业务逻辑**:
  - 校验必填字段：`name`、`category_id`。
  - `purchase_price`, `price`, `stock`, `barcode` 均为可选。
  - 记录 `creator_id` 为当前登录用户。

### 2.2 获取商品列表
- **接口**: `GET /v1/goods`
- **参数**: `page`, `pageSize`, `name` (可选), `categoryId` (可选), `barcode` (可选)
- **响应数据**: 
  - `total`: 符合查询条件的商品总数
  - `data`: `GoodsItem[]` 
  - **重要**: 每个商品项需额外包含 `categoryName` (类别名称), `creator` (创建者用户名), `creatorRole` (创建者角色 'admin'|'manager'|'employee')，用于前端权限展示和判断。

### 2.3 修改/删除商品
- **接口**: `PUT /v1/goods/{id}`, `DELETE /v1/goods/{id}`
- **权限控制**:
  - **原则**: 仅允许 **创建者本人** 或 **级别更高** 的账户操作。
  - **级别**: admin (3) > manager (2) > employee (1)
  - **拦截**: 越权操作返回 `403 Forbidden`。

## 3. 字段扩展性
- 后端在接收和存储时，建议对 JSON 结构保持一定宽容度，或使用键值对表存储扩展属性，以支持未来可能增加的字段（如保质期、产地等）。
