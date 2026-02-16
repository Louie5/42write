# 系统架构规格书

<meta>
  <document-id>42write-sys-spec</document-id>
  <version>1.0.0</version>
  <project>42write WebApp</project>
  <type>系统架构规格书</type>
  <created>2026-02-16</created>
  <depends>real.md, cog.md, pr.spec.md, userstory.spec.md</depends>
</meta>

---

## 1. 架构概述

### 1.1 技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 全站框架 | Next.js 15 | App Router 模式 |
| CSS 框架 | Tailwind CSS | 原子化 CSS |
| UI 组件 | shadcn/ui | 可定制组件库 |
| 包管理 | Bun | 高性能包管理器 |
| 数据库（云端） | Neon | Serverless PostgreSQL |
| 数据库（本地） | PostgreSQL | 本地开发环境 |
| ORM | Drizzle ORM | 类型安全的 ORM |
| 认证授权 | Better Auth | 支持匿名 + 注册账户 |
| AI 框架 | Vercel AI SDK | 流式响应支持 |
| 部署平台 | Vercel / EdgeOne Pages | 边缘部署 |

### 1.2 架构模式

```
分层架构 + 模块化设计
├── Presentation Layer（展示层）- React 组件
├── Application Layer（应用层）- API Routes, Server Actions
├── Domain Layer（领域层）- 业务逻辑, Services
└── Infrastructure Layer（基础设施层）- Database, External APIs
```

### 1.3 部署架构

```
┌─────────────────────────────────────────────────────────────┐
│                        CDN (Edge)                           │
│                   静态资源 + 边缘渲染                         │
├─────────────────────────────────────────────────────────────┤
│                     Next.js 应用                             │
│              (Vercel / EdgeOne Pages)                      │
├─────────────────────────────────────────────────────────────┤
│                      API Gateway                             │
│              (Next.js API Routes)                           │
├──────────────────────┬──────────────────────────────────────┤
│   服务端渲染 (SSR)   │         服务端组件                     │
│   - 登录/注册页面    │         - 用户数据                     │
│   - 管理后台         │         - 会话列表                     │
├──────────────────────┴──────────────────────────────────────┤
│                    BaaS (Neon)                              │
│              PostgreSQL + Drizzle ORM                       │
├─────────────────────────────────────────────────────────────┤
│                    本地客户端                                 │
│         (IndexedDB + Service Worker)                        │
│              离线写作 + 数据同步                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. 子系统设计

### 2.1 子系统概览

| 子系统 | 职责 | 优先级 |
|--------|------|--------|
| Auth Subsystem | 用户认证与授权 | P0 |
| Writing Subsystem | 写作会话与内容管理 | P0 |
| Timer Subsystem | 倒计时与超时处理 | P0 |
| RecycleBin Subsystem | 回收站与内容恢复 | P1 |
| Sync Subsystem | 跨设备数据同步 | P1 |
| Offline Subsystem | 离线写作支持 | P2 |
| Admin Subsystem | 系统管理 | P2 |

### 2.2 Auth Subsystem（认证子系统）

**职责**: 处理用户注册、登录、登出和会话管理

**组件**:
- `AuthService`: 认证业务逻辑
- `SessionManager`: 会话管理
- `DeviceFingerprint`: 设备指纹识别

**接口**:
- 输入: 用户凭证（邮箱/密码/设备指纹）
- 输出: 认证状态、会话 token

**依赖**:
- 依赖: Better Auth
- 被依赖: Writing Subsystem, Sync Subsystem

### 2.3 Writing Subsystem（写作子系统）

**职责**: 管理写作会话的创建、编辑、持久化

**组件**:
- `SessionService`: 会话 CRUD 操作
- `ContentService`: 内容实时保存
- `WordCounter`: 字数统计

**接口**:
- 输入: 用户写作内容
- 输出: 会话状态、内容快照

**依赖**:
- 依赖: Auth Subsystem, Timer Subsystem
- 被依赖: RecycleBin Subsystem

### 2.4 Timer Subsystem（计时器子系统）

**职责**: 管理倒计时、触发超时事件

**组件**:
- `TimerService`: 计时器逻辑
- `TimeSync`: 服务端时间同步
- `TimeoutHandler`: 超时事件处理

**接口**:
- 输入: 时长配置
- 输出: 倒计时状态、超时事件

**约束（来自 real.md）**:
- C3: 必须使用服务端时间作为权威时间源

**依赖**:
- 依赖: Writing Subsystem
- 被依赖: RecycleBin Subsystem

### 2.5 RecycleBin Subsystem（回收站子系统）

**职责**: 管理已清除内容的存储、恢复和过期清理

**组件**:
- `RecycleBinService`: 回收站 CRUD
- `ContentRecovery`: 内容恢复逻辑
- `ExpirationJob`: 过期清理定时任务

**接口**:
- 输入: 清除的内容
- 输出: 可恢复的内容列表

**约束（来自 real.md）**:
- C2: 内容必须在回收站保留7天

**依赖**:
- 依赖: Writing Subsystem, Timer Subsystem

### 2.6 Sync Subsystem（同步子系统）

**职责**: 处理跨设备数据同步

**组件**:
- `SyncService`: 数据同步逻辑
- `ConflictResolver`: 冲突解决
- `CloudStorage`: 云端存储

**接口**:
- 输入: 本地变更
- 输出: 同步状态

**依赖**:
- 依赖: Auth Subsystem, Writing Subsystem

### 2.7 Offline Subsystem（离线子系统）

**职责**: 支持离线环境下的写作和数据持久化

**组件**:
- `IndexedDBManager`: 本地数据库管理
- `ServiceWorker`: 离线缓存策略
- `OfflineDetector`: 网络状态检测
- `SyncQueue`: 离线变更队列

**接口**:
- 输入: 网络状态变更
- 输出: 本地存储状态

**约束（来自 real.md）**:
- C4: 离线内容必须本地持久化

---

## 3. API 设计

### 3.1 API 概览

```
/api
├── /auth
│   ├── POST /register      # 用户注册
│   ├── POST /login         # 用户登录
│   ├── POST /logout        # 用户登出
│   └── GET  /session      # 获取当前会话
├── /sessions
│   ├── GET  /             # 获取会话列表
│   ├── POST /             # 创建新会话
│   ├── GET  /:id         # 获取会话详情
│   ├── PUT  /:id         # 更新会话
│   └── DELETE /:id       # 删除会话
├── /content
│   ├── GET  /:sessionId  # 获取会话内容
│   ├── POST /:sessionId # 保存内容（实时）
│   └── DELETE /:sessionId # 清除内容
├── /timer
│   ├── GET  /sync        # 获取服务端时间
│   └── POST /validate   # 验证计时器
├── /recycle-bin
│   ├── GET  /            # 获取回收站列表
│   ├── GET  /:id        # 获取单条详情
│   └── POST /:id/recover # 恢复内容
├── /sync
│   ├── GET  /pull        # 拉取云端数据
│   └── POST /push       # 上传本地数据
└── /admin
    ├── GET  /stats       # 系统统计
    └── GET  /users      # 用户列表
```

### 3.2 核心 API 详细设计

#### POST /api/sessions

**描述**: 创建新的写作会话

**认证**: Required

**请求**:
```json
{
  "duration": 300,           // 时长（秒）
  "title": "可选标题",
  "autoStart": true          // 是否自动开始
}
```

**响应**:
- 201: `{ "sessionId": "ws-20260216-xxxx", "startTime": "..." }`
- 400: 参数验证失败
- 401: 未认证

#### POST /api/content/:sessionId

**描述**: 实时保存写作内容

**认证**: Required

**请求**:
```json
{
  "text": "写作内容",
  "wordCount": 123
}
```

**响应**:
- 200: `{ "saved": true, "timestamp": "..." }`
- 401: 未认证
- 404: 会话不存在

#### GET /api/timer/sync

**描述**: 获取服务端时间用于计时器同步

**认证**: Optional

**响应**:
```json
{
  "serverTime": "2026-02-16T09:51:00Z",
  "timezone": "UTC"
}
```

**约束（来自 real.md）**:
- C3: 必须使用服务端时间作为权威时间源

#### DELETE /api/content/:sessionId

**描述**: 超时后清除会话内容

**认证**: Required

**触发条件**: 倒计时结束

**响应**:
- 200: `{ "cleared": true, "recycleBinId": "rb-xxx" }`
- 内容自动写入回收站，保留7天

---

## 4. 目录结构

### 4.1 Next.js App Router 结构

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 认证路由组
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (main)/                   # 主应用路由组
│   │   ├── writer/               # 写作页面
│   │   │   ├── [sessionId]/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── recycle-bin/          # 回收站页面
│   │   │   └── page.tsx
│   │   ├── history/              # 历史记录页面
│   │   │   └── page.tsx
│   │   └── settings/             # 设置页面
│   │       └── page.tsx
│   ├── admin/                    # 管理后台
│   │   └── page.tsx
│   ├── api/                      # API 路由
│   │   ├── auth/
│   │   │   └── [...all]/
│   │   ├── sessions/
│   │   │   └── [...all]/
│   │   ├── content/
│   │   │   └── [...all]/
│   │   ├── timer/
│   │   │   └── sync/
│   │   ├── recycle-bin/
│   │   │   └── [...all]/
│   │   └── sync/
│   │       └── [...all]/
│   ├── layout.tsx
│   ├── page.tsx                  # 首页/引导页
│   └── globals.css
├── components/                   # React 组件
│   ├── ui/                       # 基础 UI 组件（shadcn/ui）
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   ├── writer/                   # 写作相关组件
│   │   ├── Editor.tsx            # 核心编辑器
│   │   ├── CountdownTimer.tsx    # 倒计时器
│   │   ├── WordCounter.tsx       # 字数统计
│   │   ├── SessionList.tsx       # 会话列表
│   │   └── OfflineIndicator.tsx  # 离线指示器
│   ├── recycle-bin/              # 回收站组件
│   │   ├── RecycleBinList.tsx   # 回收站列表
│   │   ├── ContentPreview.tsx    # 内容预览
│   │   └── RecoveryButton.tsx   # 恢复按钮
│   ├── auth/                     # 认证组件
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   └── layout/                   # 布局组件
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── OfflineWrapper.tsx
├── lib/                          # 工具函数和配置
│   ├── db/                       # 数据库
│   │   ├── schema.ts             # Drizzle schema
│   │   ├── index.ts              # 数据库实例
│   │   └── migrations/           # 迁移文件
│   ├── auth/                     # 认证
│   │   ├── config.ts             # Better Auth 配置
│   │   └── client.ts            # 客户端认证
│   ├── encryption.ts             # 加密工具
│   ├── time-sync.ts              # 时间同步
│   └── utils.ts                  # 通用工具
├── services/                     # 业务逻辑层
│   ├── auth.service.ts           # 认证服务
│   ├── session.service.ts        # 会话服务
│   ├── content.service.ts        # 内容服务
│   ├── timer.service.ts          # 计时器服务
│   ├── recycle-bin.service.ts    # 回收站服务
│   └── sync.service.ts           # 同步服务
├── hooks/                        # React Hooks
│   ├── useWriter.ts              # 写作状态管理
│   ├── useTimer.ts               # 计时器 Hook
│   ├── useOffline.ts             # 离线状态 Hook
│   ├── useSync.ts                # 同步状态 Hook
│   └── useSession.ts             # 会话管理 Hook
├── types/                        # TypeScript 类型
│   ├── session.ts                # 会话类型
│   ├── content.ts                # 内容类型
│   └── user.ts                   # 用户类型
├── constants/                    # 常量
│   ├── durations.ts              # 时长常量
│   └── config.ts                 # 配置常量
└── stores/                       # 状态管理
    └── writer.store.ts           # 写作状态存储
```

### 4.2 目录命名规范

| 目录 | 用途 | 命名规范 |
|------|------|---------|
| app/ | 路由和页面 | lowercase, kebab-case |
| components/ | React 组件 | PascalCase.tsx |
| lib/ | 工具函数 | camelCase.ts |
| services/ | 业务逻辑 | camelCase.service.ts |
| hooks/ | 自定义 Hooks | use*.ts, camelCase.ts |
| types/ | 类型定义 | camelCase.ts |
| constants/ | 常量 | camelCase.ts |

---

## 5. 安全架构

### 5.1 安全层次

```
┌─────────────────────────────────────┐
│           传输层安全                │
│         (HTTPS, HSTS)               │
├─────────────────────────────────────┤
│           身份认证                   │
│    (Better Auth + Session)          │
├─────────────────────────────────────┤
│           授权控制                   │
│    (RBAC + 资源所有权验证)           │
├─────────────────────────────────────┤
│           数据保护                   │
│  (加密存储 + 输入验证 + SQL 防护)     │
└─────────────────────────────────────┘
```

### 5.2 安全需求矩阵

| 层级 | 安全需求 | 实现方案 |
|------|---------|---------|
| 传输层 | 加密通信 | HTTPS only, HSTS |
| 身份认证 | 密码保护 | bcrypt 哈希 |
| 身份认证 | 会话管理 | JWT + 过期时间 |
| 授权控制 | 角色权限 | user/admin 角色 |
| 授权控制 | 资源所有权 | user_id 验证 |
| 数据保护 | 内容加密 | AES-256-GCM 加密 |
| 数据保护 | 输入验证 | Zod schemas |
| 数据保护 | SQL 注入防护 | 参数化查询（Drizzle） |
| 数据保护 | XSS 防护 | React 自动转义 |

### 5.3 约束实现（来自 real.md）

| 约束 ID | 约束内容 | 实现方案 |
|--------|---------|---------|
| C1 | 用户写作内容数据安全 | AES-256-GCM 加密存储 |
| C2 | 内容清除可恢复 | 回收站7天保留机制 |
| C3 | 写作时长精确计时 | 服务端时间同步 + 验证 API |
| C4 | 离线写作本地持久化 | IndexedDB + Service Worker |

---

## 6. 数据库设计

### 6.1 数据库 Schema

```typescript
// src/lib/db/schema.ts

// 用户表
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique(),
  deviceFingerprint: varchar('device_fingerprint', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
  lastActive: timestamp('last_active').defaultNow(),
  role: varchar('role', { length: 20 }).default('user'), // user/admin
  subscription: varchar('subscription', { length: 20 }).default('free'), // free/premium
});

// 写作会话表
export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  title: varchar('title', { length: 255 }),
  duration: integer('duration').notNull(), // 秒
  startTime: timestamp('start_time'),
  endTime: timestamp('end_time'),
  status: varchar('status', { length: 20 }).default('active'), // active/completed/expired/archived
  wordCount: integer('word_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// 写作内容表（加密存储）
export const contents = pgTable('contents', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').references(() => sessions.id).notNull(),
  encryptedText: text('encrypted_text').notNull(), // 加密后的内容
  iv: varchar('iv', { length: 32 }).notNull(), // 初始向量
  clearedAt: timestamp('cleared_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 回收站表
export const recycleBin = pgTable('recycle_bin', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  originalSessionId: uuid('original_session_id').references(() => sessions.id),
  encryptedContent: text('encrypted_content').notNull(),
  iv: varchar('iv', { length: 32 }).notNull(),
  clearedAt: timestamp('cleared_at').defaultNow(),
  expiresAt: timestamp('expires_at').notNull(), // 清除后7天
  status: varchar('status', { length: 20 }).default('available'), // available/expired/permanently_deleted
});

// 计时器配置表
export const timerConfigs = pgTable('timer_configs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  durationSeconds: integer('duration_seconds').notNull(),
  isDefault: boolean('is_default').default(false),
  autoStart: boolean('auto_start').default(true),
  soundEnabled: boolean('sound_enabled').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});
```

### 6.2 索引设计

| 表名 | 索引字段 | 用途 |
|------|---------|------|
| users | email | 登录查询 |
| users | device_fingerprint | 匿名用户识别 |
| sessions | user_id | 用户会话列表 |
| sessions | status | 会话状态筛选 |
| contents | session_id | 会话内容查询 |
| recycle_bin | user_id | 用户回收站 |
| recycle_bin | expires_at | 过期清理任务 |

---

## 7. 技术决策记录

### ADR-001: 框架选择

**状态**: Accepted

**上下文**:
42write WebApp 需要一个支持服务端渲染、SEO 友好、开发体验优秀的 Web 框架。

**决策**:
选择 Next.js 15 with App Router

**理由**:
- App Router 支持 React Server Components
- 服务端渲染优化首屏加载
- API Routes 简化后端开发
- Vercel 原生部署支持

**后果**:
- 需要学习新的 App Router 模式
- 路由结构发生变化

---

### ADR-002: 数据库选择

**状态**: Accepted

**上下文**:
需要支持结构化数据存储，具备扩展性，同时支持本地开发和云端部署。

**决策**:
选择 PostgreSQL（本地 + Neon 云端）

**理由**:
- Neon 提供 Serverless PostgreSQL，按需付费
- 支持 JSON 类型，丰富数据结构
- Drizzle ORM 优秀 TypeScript 支持
- 成熟稳定，生态丰富

**后果**:
- 需要处理冷启动延迟
- 需要管理连接池

---

### ADR-003: ORM 框架选择

**状态**: Accepted

**上下文**:
需要类型安全的 ORM，能够与 TypeScript 完美集成。

**决策**:
选择 Drizzle ORM

**理由**:
- 轻量级，性能优秀
- TypeScript 支持极佳
- SQL-like 语法，学习曲线低
- 支持 Neon Serverless

**后果**:
- 生态相对 Prisma 较小
- 迁移工具不如 Prisma 完善

---

### ADR-004: 认证方案选择

**状态**: Accepted

**上下文**:
需要支持匿名用户和注册用户两种模式，简化开发流程。

**决策**:
选择 Better Auth

**理由**:
- 开源，类型安全
- 内置匿名认证支持
- 支持多种认证方式
- 易于扩展

**后果**:
- 需要学习新框架
- 社区相对较小

---

### ADR-005: 内容加密方案

**状态**: Accepted

**上下文**:
根据 C1 约束，用户写作内容必须加密存储。

**决策**:
使用 AES-256-GCM 加密

**理由**:
- 对称加密，性能优秀
- GCM 模式提供完整性验证
-业界标准，广泛使用

**实现**:
- 加密密钥存储在环境变量
- 每个内容使用独立的 IV
- 加密后存储密文和 IV

---

### ADR-006: 离线存储方案

**状态**: Accepted

**上下文**:
根据 C4 约束，离线模式下写作内容必须本地持久化。

**决策**:
使用 IndexedDB + Service Worker

**理由**:
- 浏览器原生支持
- 存储容量大
- Service Worker 实现离线缓存
- 支持后台同步

**实现**:
- 使用 idb 库封装 IndexedDB 操作
- Service Worker 拦截请求实现离线
- 网络恢复后自动同步

---

## 8. 非功能性需求

### 8.1 性能要求

| 指标 | 目标 | 说明 |
|------|------|------|
| 首屏加载 | < 3s | 首次内容渲染 |
| 文字输入延迟 | < 50ms | 按键到显示 |
| 倒计时精度 | ±100ms | 服务端时间同步 |
| API 响应 | < 500ms | 不含外部调用 |

### 8.2 可用性要求

| 指标 | 目标 |
|------|------|
| 系统可用性 | 99% |
| 故障恢复时间 | < 1 小时 |
| 数据备份频率 | 每日 |

### 8.3 兼容性要求

| 类别 | 支持范围 |
|------|---------|
| 浏览器 | Chrome, Firefox, Safari, Edge（最近2年） |
| 移动端 | iOS Safari, Android Chrome |
| 屏幕尺寸 | 响应式设计 |

---

## 9. 附录

### 9.1 文档依赖

- `.42cog/real/real.md` - 现实约束文档
- `.42cog/cog/cog.md` - 认知模型文档
- `spec/pm/pr.spec.md` - 产品需求规格书
- `spec/pm/userstory.spec.md` - 用户故事规格书

### 9.2 技术文档链接

| 技术 | 文档 |
|------|------|
| Next.js | https://nextjs.org/docs |
| Tailwind CSS | https://tailwindcss.com/docs |
| shadcn/ui | https://ui.shadcn.com |
| Bun | https://bun.com/docs |
| Drizzle ORM | https://orm.drizzle.team |
| Better Auth | https://www.better-auth.com |
| Vercel AI SDK | https://ai-sdk.dev |
| Neon | https://neon.com/docs |

### 9.3 版本历史

| 版本 | 日期 | 变更说明 |
|-----|-----|---------|
| 1.0.0 | 2026-02-16 | 初始版本（42write WebApp） |

---

**文档版本：** v1.0.0
**创建日期：** 2026-02-16
**维护者：** 42write 团队
