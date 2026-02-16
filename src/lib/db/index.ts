import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// 创建 Neon 数据库连接
const sql = neon(process.env.DATABASE_URL!);

// 创建 Drizzle 实例
export const db = drizzle(sql, { schema });

export type Database = typeof db;
