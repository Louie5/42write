# 42write WebApp - Reality Constraints Document

<meta>
  <document-id>42write-real</document-id>
  <version>1.0.0</version>
  <project>42write WebApp</project>
  <type>Reality Constraints</type>
  <created>2026-02-16</created>
</meta>

## Document Purpose

本文档定义了 42write WebApp 项目必须遵守的现实约束，确保产品设计和技术实现符合安全、合规和业务要求。

<constraints>

## Required Constraints (Maximum 4)

<constraint required="true" id="C1">
<title>用户写作内容的数据安全</title>
<description>用户的写作内容属于用户个人资产，必须加密存储，未经用户明确授权不得泄露给任何第三方</description>
<rationale>写作内容是用户的创造性资产，涉及用户隐私和知识产权，必须严格保护</rationale>
<violation-consequence>可能导致用户信任崩塌、法律纠纷、品牌声誉受损</violation-consequence>
</constraint>

<constraint required="true" id="C2">
<title>内容清除机制的可恢复性</title>
<description>"停笔即焚"机制清除的内容必须在用户回收站中保留一定期限（至少7天），用户可在此期间恢复已清除的内容</description>
<rationale>防止用户因误操作或超时导致重要内容永久丢失，提供安全的容错机制</rationale>
<violation-consequence>用户可能丢失重要创作内容，导致用户体验极差、用户流失</violation-consequence>
</constraint>

<constraint required="true" id="C3">
<title>写作时长的精确计时</title>
<description>倒计时计时器必须精确可靠，使用服务端时间作为权威时间源，防止客户端时间篡改导致计时不准确</description>
<rationale>计时器是核心激励机制的关键组件，必须确保准确性和公正性</rationale>
<violation-consequence>计时不准确会破坏产品核心机制，导致用户信任度下降</violation-consequence>
</constraint>

<constraint required="true" id="C4">
<title>离线写作数据的本地持久化</title>
<description>离线模式下写作的内容必须在本地设备持久化存储，在网络恢复后自动同步到服务端，防止本地数据因页面关闭而丢失</description>
<rationale>离线写作是核心功能卖点，必须确保离线环境下的数据安全</rationale>
<violation-consequence>用户离线创作的内容可能丢失，导致核心体验受损</violation-consequence>
</constraint>

## Optional Constraints (Maximum 3)

<constraint required="false" id="C5">
<title>账户注册的去冗余化</title>
<description>同一设备或同一IP地址仅允许创建有限数量（最多3个）的匿名账户，防止滥用</description>
<rationale>防止用户恶意创建大量账户进行刷数据等滥用行为</rationale>
</constraint>

<constraint required="false" id="C6">
<title>内容长度限制</title>
<description>单次写作-session的内容长度建议设置上限（如10万字符），超出后提醒用户分段创作</description>
<rationale>过长的单次内容不利于"思维切片"的产品定位，也会影响性能</rationale>
</constraint>

<constraint required="false" id="C7">
<title>写作会话的独立性</title>
<description>每个写作会话应该是独立的"思维切片"，会话之间无关联，用户可同时开启多个会话</description>
<rationale>强化"思维切片"的产品理念，允许用户并行进行多个创作任务</rationale>
</constraint>

</constraints>

## Technical Environment

<environment>
<stack>
  前端: Next.js 15 + Tailwind CSS + shadcn/ui + TypeScript
  后端: Bun/Node.js + PostgreSQL + Drizzle ORM
  认证: Better Auth
  AI集成: Vercel AI SDK + Claude/GPT-4
  托管: Vercel / EdgeOne Pages
  数据库: Neon / Supabase
</stack>
</environment>

## Constraint Checklist

- [x] C1: 用户写作内容的数据安全 - 必选
- [x] C2: 内容清除机制的可恢复性 - 必选
- [x] C3: 写作时长的精确计时 - 必选
- [x] C4: 离线写作数据的本地持久化 - 必选
- [x] C5: 账户注册的去冗余化 - 可选
- [x] C6: 内容长度限制 - 可选
- [x] C7: 写作会话的独立性 - 可选
</constraints>
</meta>
