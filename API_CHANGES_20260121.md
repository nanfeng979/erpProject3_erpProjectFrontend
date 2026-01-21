# API 变动通知 (API Changes)

**日期**: 2026-01-21
**变动内容**: 商品类别管理接口 (Goods Category Management)

## 1. 接口路径与方法修正
由于之前的路由配置导致 `DELETE` 请求冲突（405 错误），现将编辑（PUT）与删除（DELETE）接口统一为一个详情路由。

- **获取树结构**: `GET /v1/goods/category/tree` (无变动)
- **新增类别**: `POST /v1/goods/category` (无变动)
- **编辑类别**: `PUT /v1/goods/category/{id}` (原路径支持)
- **删除类别**: `DELETE /v1/goods/category/{id}` (**现已修复，支持 DELETE 方法**)

## 2. 字段变动
- 响应数据中增加了 `creator` 字段，表示该类别的创建者用户名（只读）。

## 3. 权限变更 (重要)
为了系统安全性，商品类别的编辑和删除操作现在增加了权限校验：

- **谁可以操作？**
  - 该类别的**创建者**本人。
  - **系统管理员 (admin)**。
  - 创建者的**直接或间接上级**（基于角色等级：admin > manager > employee）。
- **拦截表现**:
  - 如果当前用户权限不足，接口将返回 `code: 403`，message 为 `您没有权限编辑或删除此类别（仅限创建者或上级）`。
  - 前端请务必捕获 403 错误并弹出对应的 message。

## 4. 示例数据更新
`GET /v1/goods/category/tree` 响应示例：
```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "name": "茶",
      "creator": "admin",
      "parentId": null,
      "children": [...]
    }
  ]
}
```
