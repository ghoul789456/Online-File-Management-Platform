# 文件管理系统

一个基于 React + Express + PostgreSQL 的在线文件管理平台。

## 功能

- 用户注册 / 登录
- 文件夹目录树（多级嵌套）
- 文件创建、重命名、删除、移动
- 在线文本编辑器（Markdown 预览）
- 文件搜索
- 拖拽移动文件

## 技术栈

| 前端 | 后端 | 数据库 |
|------|------|--------|
| React 18 | Node.js + Express | PostgreSQL |
| Redux Toolkit | TypeScript | Prisma v7 |
| Vite | JWT 认证 |  |

## 快速开始

### 前置要求

- Node.js >= 18
- PostgreSQL（本地安装或远程均可）

### 1. 克隆项目

```bash
git clone <你的仓库地址>
cd file-manager
```

### 2. 配置数据库

修改 `server/.env`，填入你自己的数据库连接信息：

```env
DATABASE_URL="postgresql://你的用户名:你的密码@localhost:5432/file_manager"
JWT_SECRET="改成任意字符串"
```

> 确保你的 PostgreSQL 服务已启动，如果没有 `file_manager` 数据库，后面的命令会自动创建。

### 3. 安装依赖

```bash
# 后端
cd server
npm install

# 前端
cd ../client
npm install
```

### 4. 初始化数据库

```bash
cd ../server
npx prisma generate
npx prisma db push
```

### 5. 启动项目

**开发模式**（前后端分开启动，推荐）：

```bash
# 终端 1：启动后端（端口 3001）
cd server
npm run dev

# 终端 2：启动前端（端口 5173，自动代理 API 到后端）
cd client
npm run dev
```

打开浏览器访问 `http://localhost:5173`

**生产模式**（一个服务搞定）：

```bash
cd server
npm run build

cd ../client
npm run build

cd ../server
npm run production
```

访问 `http://localhost:3001`

## 项目结构

```
file-manager/
├── client/                  # 前端 React 应用
│   └── src/
│       ├── components/      # 组件（侧边栏、文件列表、编辑器等）
│       ├── pages/           # 页面（登录页、主面板）
│       ├── store/           # Redux 状态管理
│       ├── hooks/           # 自定义 Hook
│       ├── router/          # 路由守卫
│       └── utils/           # API 请求封装
├── server/                  # 后端 Express 服务
│   └── src/
│       ├── controllers/     # 控制器（处理请求逻辑）
│       ├── routes/          # 路由定义
│       ├── middleware/       # 中间件（认证、错误处理）
│       └── utils/           # 工具（Prisma 连接、JWT）
└── README.md
```

## API 接口

### 认证
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录 |
| GET | `/api/auth/me` | 获取当前用户信息 |

### 文件夹
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/folders` | 获取文件夹树 |
| GET | `/api/folders/flat` | 获取扁平列表 |
| POST | `/api/folders` | 创建文件夹 |
| PUT | `/api/folders/:id` | 重命名 |
| PUT | `/api/folders/:id/move` | 移动 |
| DELETE | `/api/folders/:id` | 删除 |

### 文件
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/files` | 获取文件列表 |
| GET | `/api/files/:id` | 获取文件详情 |
| POST | `/api/files` | 创建文件 |
| PUT | `/api/files/:id` | 重命名 |
| PUT | `/api/files/:id/move` | 移动 |
| PUT | `/api/files/:id/content` | 更新内容 |
| GET | `/api/files/:id/content` | 获取内容 |
| DELETE | `/api/files/:id` | 删除 |
