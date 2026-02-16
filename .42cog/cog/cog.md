# 42write WebApp - Cognitive Model Document

<meta>
  <document-id>42write-cog</document-id>
  <version>1.0.0</version>
  <project>42write WebApp</project>
  <type>Cognitive Model</type>
  <created>2026-02-16</created>
  <depends>real.md</depends>
</meta>

## Document Purpose

本文档定义了 42write WebApp 的认知模型，基于 **Agents + Information + Context** 框架，描述系统中的核心实体、智能体及其交互关系。

---

## 1. Agents

<agents>

### 1.1 Human Agents

<agent type="human" id="A1">
<name>Writer（写作者）</name>
<identifier>通过设备指纹 + 匿名账户ID或注册账户ID唯一识别</identifier>
<classification>
  <by-user-type>匿名用户 | 注册用户</by-user-type>
  <by-behavior>拖延症患者 | 完美主义者 | 追求心流者 | 快速草稿者</by-behavior>
</classification>
<capabilities>
- 创建写作会话
- 设置写作时长（5min/15min/30min/60min/自定义）
- 实时写作输出
- 回收已清除的内容
- 同步跨设备数据
</capabilities>
<goals>
- 对抗拖延症，完成写作任务
- 摆脱完美主义陷阱，快速产出初稿
- 进入心流状态，专注创作
- 捕捉瞬间灵感，收获思维切片
</goals>
</agent>

<agent type="human" id="A2">
<name>Admin（管理员）</name>
<identifier>通过管理员账户ID识别</identifier>
<classification>
  <by-role>超级管理员 | 内容管理员</by-role>
</classification>
<capabilities>
- 管理系统设置
- 查看用户数据（需合规授权）
- 配置系统参数
- 处理用户反馈
</capabilities>
<goals>
- 保障系统稳定运行
- 优化用户体验
- 合规管理数据
</goals>
</agent>

### 1.2 AI Agents

<agent type="ai" id="A3">
<name>Writing Assistant（写作助手）</name>
<identifier>通过 Vercel AI SDK + Claude/GPT-4 模型识别</identifier>
<classification>
  <by-function>辅助创作 | 内容润色 | 灵感激发</by-function>
</classification>
<interaction-pattern>
- 输入：用户的写作片段或创作需求
- 输出：写作建议、润色意见、灵感提示
- 模式：按需调用，非主动干扰
</interaction-pattern>
</agent>

</agents>

---

## 2. Information

<information>

### 2.1 Core Entities

<entity id="E1">
<name>WritingSession（写作会话）</name>
<unique-code>session_id = UUID格式，如：ws-20260216-xxxxxxxx</unique-code>
<classification>
  <by-status>active（进行中）| completed（已完成）| expired（已超时清除）| archived（已归档）</by-status>
  <by-duration>5min | 15min | 30min | 60min | 自定义</by-duration>
</classification>
<attributes>
- session_id: 会话唯一标识
- user_id: 所属用户
- title: 会话标题（可选）
- content: 实时写作内容
- duration: 写作时长
- start_time: 开始时间
- end_time: 结束时间
- status: 会话状态
- word_count: 字数统计
</attributes>
<relations>
- user → session: 1:N（一个用户可创建多个写作会话）
- session → content: 1:1（一个会话对应一份写作内容）
</relations>
</entity>

<entity id="E2">
<name>Content（写作内容）</name>
<unique-code>content_id = session_id + "-content"，如：ws-20260216-xxxxxxxx-content</unique-code>
<classification>
  <by-state>active（活跃）| cleared（已清除）| recovered（已恢复）| archived（已归档）</by-state>
</classification>
<attributes>
- content_id: 内容唯一标识
- session_id: 所属会话
- text: 文字内容
- cleared_at: 清除时间
- recovered_at: 恢复时间（若有）
- retention_until: 回收站保留截止时间
</attributes>
<relations>
- session → content: 1:1
- content → recovered_content: 1:N（清除后可恢复为新内容）
</relations>
</entity>

<entity id="E3">
<name>RecycleBin（回收站）</name>
<unique-code>recycle_id = user_id + "-" + UUID</unique-code>
<classification>
  <by-availability>available（可恢复）| expired（已过期）| permanently_deleted（已永久删除）</by-availability>
</classification>
<attributes>
- recycle_id: 回收记录ID
- user_id: 所属用户
- original_session_id: 原会话ID
- original_content: 被清除的内容
- cleared_at: 清除时间
- expires_at: 过期时间（清除后7天）
- status: 状态
</attributes>
<relations>
- user → recycle_bin: 1:N
- recycle_bin → content: N:1
</relations>
</entity>

<entity id="E4">
<name>User（用户）</name>
<unique-code>user_id = UUID格式，匿名用户使用设备指纹关联</unique-code>
<classification>
  <by-auth-status>anonymous（匿名用户）| registered（注册用户）</by-auth-status>
  <by-subscription>free（免费版）| premium（付费版）</by-subscription>
</classification>
<attributes>
- user_id: 用户唯一标识
- email: 邮箱（注册用户）
- device_fingerprint: 设备指纹（匿名用户）
- created_at: 注册时间
- last_active: 最后活跃时间
- preferences: 用户偏好设置
- subscription: 订阅状态
</attributes>
<relations>
- user → session: 1:N
- user → recycle_bin: 1:N
- user → settings: 1:1
</relations>
</entity>

<entity id="E5">
<name>TimerConfig（计时器配置）</name>
<unique-code>config_id = user_id + "-" + preset_name</unique-code>
<classification>
  <by-preset>preset-5min | preset-15min | preset-30min | preset-60min | custom</by-preset>
</classification>
<attributes>
- config_id: 配置ID
- user_id: 所属用户
- duration_seconds: 时长（秒）
- is_default: 是否为默认配置
- auto_start: 是否自动开始计时
- sound_enabled: 声音提醒开关
</attributes>
<relations>
- user → timer_config: 1:N
</relations>
</entity>

### 2.2 Information Flow

<information-flow>
<flow id="F1" name="写作会话流程">
  Writer → 创建会话 → System → 分配session_id → Writer
  Writer → 输入文字 → System → 实时保存 → System
  Writer → 倒计时结束 → System → 清除内容 → 写入RecycleBin → Writer
</flow>

<flow id="F2" name="内容恢复流程">
  Writer → 打开回收站 → System → 显示可恢复内容 → Writer
  Writer → 选择恢复 → System → 恢复内容到新会话 → Writer
</flow>

<flow id="F3" name="跨设备同步流程">
  Writer(设备A) → 写作 → System → 同步到云端 → System
  Writer(设备B) → 登录 → System → 拉取云端数据 → Writer
</flow>
</information-flow>

</information>

---

## 3. Context

<context>

### 3.1 Application Context
- **应用类型**: WebApp（响应式网页应用）
- **核心场景**: 沉浸式单页面写作
- **离线支持**: Service Worker 实现离线写作

### 3.2 Technical Context
- **架构**: 前后端分离，BaaS（Supabase/Neon）
- **认证**: Better Auth（支持匿名 + 注册账户）
- **存储**: 云端 PostgreSQL + 本地 IndexedDB
- **同步**: 实时同步 + 冲突解决

### 3.3 User Experience Context
- **情感目标**: 克服拖延、获得成就感、进入心流
- **交互风格**: 极简、无干扰、沉浸式
- **核心体验**: 倒计时压迫感 → 持续输出 → 思维切片收获

</context>

---

## 4. Weight Matrix

<weights>

| 实体 | 重要性 | 说明 |
|------|--------|------|
| WritingSession | ★★★★★ | 核心业务实体，产品核心载体 |
| Content | ★★★★★ | 用户创作核心资产 |
| RecycleBin | ★★★★☆ | 保障用户体验的关键功能 |
| User | ★★★★☆ | 账户体系基础 |
| TimerConfig | ★★★☆☆ | 辅助功能 |

</weights>

---

## 5. Verification Checklist

- [x] 所有实体已定义唯一编码规则
- [x] 所有实体已定义分类方式
- [x] 实体关系已明确（1:1, 1:N, N:M）
- [x] 信息流已覆盖核心业务流程
- [x] 上下文已覆盖应用、技术、用户体验三个维度
- [x] 权重矩阵已标注核心实体优先级
</weights>
</meta>
