# 项目打包重构说明 / Repackaging Guide

本文档详细说明了将 Electron 前端与 Django 后端整合为单一可执行文件的打包流程。

## 架构变更

1.  **启动流程**: Electron 主进程 (`main.ts`) 现在负责启动和管理 Python 后端进程。
2.  **Launcher UI**: 新增了 `/launcher` 页面，用于等待后端服务就绪。
3.  **浏览器访问支持**: 打包后的应用在启动时，除了打开 Electron 窗口，还会在后台启动一个静态文件服务器（默认端口 3000），允许通过浏览器输入 `http://localhost:3000` 访问。
4.  **文件结构**:
    *   后端被打包为独立的可执行/文件夹 (`backend_dist`)。
    *   前端构建时通过 `extraResources` 将后端放入 `resources/` 目录。

## 打包步骤

### 1. 构建后端 (Backend)

首先需要将 Python 环境打包。确保你已激活虚拟环境 (`venv`)。

```bash
cd erpProjectBackend
# 确保安装了 pyinstaller
pip install pyinstaller
# 执行打包配置
pyinstaller server.spec
```

**产物**: `erpProjectBackend/dist/backend_dist` 文件夹，其中包含 `server.exe`。

### 2. 构建前端 (Frontend)

前端构建脚本会自动包含后端产物。

```bash
cd erpProjectFrontend
# 安装依赖 (如果尚未安装)
npm install
# 执行构建
npm run build
```

**配置说明 (`package.json`)**:
配置了 `extraResources`，自动将 `../erpProjectBackend/dist/backend_dist` 复制到 Electron 的 `resources/backend_dist`。

### 3. 输出

最终的安装包或解压版位于 `erpProjectFrontend/dist_electron/`。
运行生成的 `.exe` 后：
1.  应用启动进入 Launch 界面。
2.  后台自动启动 `backend_dist/server.exe` (监听 8000 端口)。
3.  Launch 界面检测到端口通畅后，"进入系统" 按钮变亮。
4.  **浏览器访问**: 你可以在浏览器中打开 `http://localhost:3000` 访问同样的系统。
5.  关闭应用时，后端进程及前端静态服务器都会被终止。

## 开发模式 (Development)

在开发模式下 (`npm run dev`)：
1.  **Electron 不会** 自动启动后端（避免路径问题）。
2.  你需要手动运行后端：
    ```bash
    cd erpProjectBackend
    python run_server.py
    ```
3.  启动前端：
    ```bash
    cd erpProjectFrontend
    npm run dev
    ```
4.  Launcher 界面会自动检测 `127.0.0.1:8000`。

## 文件变更记录

*   **`erpProjectBackend/server.spec`**: 更新了 PyInstaller 配置，包含 Django 隐式依赖和静态资源。
*   **`erpProjectFrontend/electron/main.ts`**: 新增 `child_process` 管理，负责 spawn 后端进程，并处理生命周期。
*   **`erpProjectFrontend/electron/preload.ts`**: 暴露 `electronAPI` 供渲染进程检查状态。
*   **`erpProjectFrontend/package.json`**: 添加 `extraResources` 字段。
*   **`erpProjectFrontend/src/router/index.ts`**: 将默认路由指向 `/launcher`。
*   **`erpProjectFrontend/src/views/Launcher.vue`**: 新增启动状态检测页面。

## 常见问题

*   **端口冲突**: 默认使用 8000 端口。如需修改，需同时修改 `run_server.py` 和 `electron/main.ts`。
*   **数据库**: 打包版默认使用内置 sqlite3。如果需要保留数据，请注意安装后的数据文件路径（通常在 AppData 或随 exe 目录，视配置而定。当前配置数据库位在 server 目录内，升级可能会覆盖，建议后续改为 AppData）。
