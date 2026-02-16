import { pgTable, uuid, varchar, timestamp, integer, text, boolean } from "drizzle-orm/pg-core";

// 用户表
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).unique(),
  deviceFingerprint: varchar("device_fingerprint", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  lastActive: timestamp("last_active").defaultNow(),
  role: varchar("role", { length: 20 }).default("user"),
  subscription: varchar("subscription", { length: 20 }).default("free"),
});

// 写作会话表
export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 255 }),
  duration: integer("duration").notNull(),
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  status: varchar("status", { length: 20 }).default("active"),
  wordCount: integer("word_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// 写作内容表（加密存储）
export const contents = pgTable("contents", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").references(() => sessions.id).notNull(),
  encryptedText: text("encrypted_text").notNull(),
  iv: varchar("iv", { length: 32 }).notNull(),
  clearedAt: timestamp("cleared_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 回收站表
export const recycleBin = pgTable("recycle_bin", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  originalSessionId: uuid("original_session_id").references(() => sessions.id),
  encryptedContent: text("encrypted_content").notNull(),
  iv: varchar("iv", { length: 32 }).notNull(),
  clearedAt: timestamp("cleared_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  status: varchar("status", { length: 20 }).default("available"),
});

// 计时器配置表
export const timerConfigs = pgTable("timer_configs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  durationSeconds: integer("duration_seconds").notNull(),
  isDefault: boolean("is_default").default(false),
  autoStart: boolean("auto_start").default(true),
  soundEnabled: boolean("sound_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// 类型导出
export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type Content = typeof contents.$inferSelect;
export type RecycleBinItem = typeof recycleBin.$inferSelect;
export type TimerConfig = typeof timerConfigs.$inferSelect;
