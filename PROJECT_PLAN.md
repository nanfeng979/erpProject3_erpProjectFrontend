# ERP系统前端 MVP构建计划书

**版本**: 1.0.0  
**日期**: 2026-01-20  
**负责人**: GitHub Copilot (高级软件产品经理)

## 0. 项目愿景与目标
构建一个基于 `Vite + Vue3 + TypeScript + Element Plus` 的现代化ERP系统前端架构。
本阶段专注于 **MVP (Minimum Viable Product)**，搭建稳固的地基，实现双层导航布局、标签页管理（TagsView）及核心路由逻辑。以此为基础，后续支持各业务模块（商品系统、账户系统等）的独立开发与集成。

---

## 1. 阶段一：环境初始化与工程搭建 (Infrastructure)
**目标**: 完成基础开发环境的配置，确保代码规范与技术栈统一。

- [ ] **1.1 初始化项目**
  - 使用 `npm create vite@latest` 创建项目。
  - 技术栈选择: Vue, TypeScript.
- [ ] **1.2 安装核心依赖**
  - UI框架: `element-plus` (含图标库 `@element-plus/icons-vue`).
  - 路由管理: `vue-router` (版本 4.x).
  - 状态管理: `pinia` (取代 Vuex).
  - HTTP客户端: `axios`.
  - CSS预处理: `sass` / `sass-loader`.
  - 工具库: `@vueuse/core` (可选，推荐), `lodash-es` (按需).
- [ ] **1.3配置工程规范**
  - 配置 `tsconfig.json` (路径别名 `@/*` 等).
  - 配置 `vite.config.ts` (自动按需引入 Element Plus, 设置代理 Proxy 占位).
  - 配置 ESLint + Prettier，确保团队代码风格一致。
  - 设置各个环境模式 (`.env.development`, `.env.production`).

---

## 2. 阶段二：架构设计与目录规范 (Architecture)
**目标**: 建立严格的文件夹结构，实现“高内聚低耦合”，便于模块化扩展。

- [ ] **2.1 目录结构定义**
  ```text
  src/
  ├── api/              # 接口定义 (按模块划分，如 goods.ts, user.ts)
  ├── assets/           # 静态资源 (images, styles)
  ├── components/       # 公共组件 (非业务相关，通用UI)
  ├── hooks/            # 组合式函数 (Composables)
  ├── layout/           # 核心布局组件 (Layout, Sidebar, Header, TagsView)
  ├── router/           # 路由配置 (index.ts, modules/)
  ├── store/            # Pinia状态管理 (modules/)
  ├── styles/           # 全局样式 (variables.scss, reset.scss, element-var.scss)
  ├── types/            # TypeScript 类型定义
  ├── utils/            # 工具函数 (request.ts, validate.ts)
  └── views/            # 页面视图 (按业务系统划分文件夹)
      ├── goods/        # 商品系统
      └── account/      # 账户系统
  ```
- [ ] **2.2 网络层封装**
  - 封装 `axios` 实例 (`utils/request.ts`).
  - 实现请求/响应拦截器（Token处理、统一错误提示）。

---

## 3. 阶段三：核心布局系统实现 (Core Layout - The Skeleton)
**目标**: 实现双侧边栏导航 + 顶部功能区 + 标签页历史记录的经典ERP布局。

- [ ] **3.1 全局 Layout 容器**
  - 使用 Flex 或 Grid 布局搭建整体骨架。
- [ ] **3.2 一级导航 (Main Sidebar - 左侧固定)**
  - 最顶部：Logo 区域。
  - 中间：系统级菜单图标（商品系统、账户系统、库存系统等）。
  - 交互：点击切换 `CurrentSystem` 状态，并联动二级菜单展示。
- [ ] **3.3 二级导航 (Sub Sidebar - 紧邻左侧)**
  - 根据一级导航选中的系统，动态渲染对应的子菜单树（如：商品组 -> 茶）。
  - 支持折叠/展开。
- [ ] **3.4 右侧主体框架 (Right Content Area)**
  - **顶部栏 (Header)**:
    - 左侧：店铺名称显示。
    - 右侧：功能区（当前账户信息、退出登录等）。
  - **历史标签栏 (TagsView)**:
    - 记录已打开的路由视图。
    - 支持点击切换、右键关闭、关闭其他等操作。
  - **内容显示区 (AppMain)**:
    - 使用 `<router-view>` + `<keep-alive>` 实现页面缓存与切换。
    - 实现页面切换过渡动画（可选）。

---

## 4. 阶段四：路由与状态逻辑 (Logic & State)
**目标**: 串联点击事件与视图变化，实现“首页-业务页”的无缝切换。

- [ ] **4.1 Pinia 状态仓库**
  - `user` store: 管理用户信息、Token。
  - `permission` store: 管理路由表、当前激活的系统模块。
  - `tagsView` store: 管理已打开的视图列表 (`visitedViews`, `cachedViews`)。
  - `app` store: 管理侧边栏折叠状态、系统设置。
- [ ] **4.2 路由配置**
  - 配置基础路由（Login, 404, Redirect）。
  - 配置主框架路由（Layout路由）。
  - 嵌套子路由：将业务页面作为 Layout 的 `children`。
- [ ] **4.3 标签页逻辑实现**
  - 路由守卫 (`Router Guard`): 路由变化时自动添加 Tag。
  - 点击“首页”时激活首页标签；点击“茶”时激活茶标签。

---

## 5. 阶段五：MVP 功能演示 (Demo Feature)
**目标**: 落地一个具体场景，验证架构可用性。

- [ ] **5.1 首页 (Dashboard)**
  - 默认展示，只显示 Logo 或欢迎语。
  - TopBar 显示“首页”。
- [ ] **5.2 商品系统 - 茶 (Goods Module)**
  - 在一级菜单添加“商品系统”。
  - 在二级菜单添加“商品管理”组 -> “茶”页面。
  - 创建 `views/goods/tea/index.vue` 组件，包含简单的增删改查 UI 骨架。
  - 模拟“新增茶词条”交互：点击后若需弹窗或跳转，保持在右侧区域内。
- [ ] **5.3 接口规范示例**
  - 定义 `Tea` 接口类型 (`interface`).
  - 编写 Mock API 文档注释（后端未动，前端先行）。
- [ ] **5.4 账户管理模块（账户系统）**
  - 新增个人中心、创建子账户、子账户列表页面。
  - 通过 Pinia 校验当前角色可选权限。
  - 提供账户创建接口规范，明确角色授权链路与加载态交互。

---

## 6. 后续规划 (Next Steps)
- 登录/权限控制模块。
- 完善的错误处理与 Loading 状态。
- 组件库二次封装（搜索栏、通用表格、弹窗）。
