import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sessions, contents } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { encrypt } from "@/lib/encryption";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { duration, title, autoStart } = body;

    // 创建新会话
    const sessionId = uuidv4();
    const now = new Date();
    const endTime = new Date(now.getTime() + duration * 1000);

    await db.insert(sessions).values({
      id: sessionId,
      userId: "anonymous", // TODO: 替换为实际用户ID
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

    return NextResponse.json({
      sessionId,
      startTime: autoStart ? now.toISOString() : null,
    });
  } catch (error) {
    console.error("Failed to create session:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const userId = "anonymous"; // TODO: 替换为实际用户ID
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
      { status: 500 }
    );
  }
}
