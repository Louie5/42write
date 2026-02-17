import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sessions, contents } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { encrypt } from "@/lib/encryption";
import { v4 as uuidv4 } from "uuid";

// 获取或创建匿名用户ID
function getUserId(request: NextRequest): string {
  // 从 cookie 获取用户ID，如果没有则生成新的
  let userId = request.cookies.get("userId")?.value;
  if (!userId) {
    userId = uuidv4();
  }
  return userId;
}

// 创建新会话
export async function POST(request: NextRequest) {
  try {
    const userId = getUserId(request);
    const body = await request.json();
    const { duration, title, autoStart } = body;

    // 创建新会话
    const sessionId = uuidv4();
    const now = new Date();
    const endTime = new Date(now.getTime() + duration * 1000);

    await db.insert(sessions).values({
      id: sessionId,
      userId,
      title: title || null,
      duration,
      startTime: autoStart ? now : null,
      endTime: autoStart ? endTime : null,
      status: "active",
      wordCount: 0,
    });

    // 创建空内容
    const { encrypted, iv } = encrypt("");
    await db.insert(contents).values({
      id: uuidv4(),
      sessionId,
      encryptedText: encrypted,
      iv,
    });

    const response = NextResponse.json({
      sessionId,
      startTime: autoStart ? now.toISOString() : null,
    });

    // 设置用户 cookie
    response.cookies.set("userId", userId, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365, // 1年
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Failed to create session:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 },
    );
  }
}

// 获取用户的会话列表
export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request);

    const userSessions = await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(sessions.createdAt);

    return NextResponse.json(userSessions);
  } catch (error) {
    console.error("Failed to fetch sessions:", error);
    return NextResponse.json(
      { error: "Failed to fetch sessions" },
      { status: 500 },
    );
  }
}
