import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sessions, contents, recycleBin } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { encrypt, decrypt } from "@/lib/encryption";

// 获取用户ID
function getUserId(request: NextRequest): string {
  return request.cookies.get("userId")?.value || "anonymous";
}

// 清除会话内容并保存到回收站
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> },
) {
  try {
    const userId = getUserId(request);
    const { sessionId } = await params;

    // 获取会话
    const session = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .then((rows) => rows[0]);

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // 获取内容
    const content = await db
      .select()
      .from(contents)
      .where(eq(contents.sessionId, sessionId))
      .then((rows) => rows[0]);

    if (!content) {
      return NextResponse.json({ error: "Content not found" }, { status: 404 });
    }

    // 解密内容
    const decryptedText = decrypt(content.encryptedText, content.iv);

    // 如果内容为空，直接标记会话为过期
    if (!decryptedText.trim()) {
      await db
        .update(sessions)
        .set({ status: "expired" })
        .where(eq(sessions.id, sessionId));

      return NextResponse.json({
        success: true,
        recycled: false,
      });
    }

    // 计算过期时间（7天后）
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // 保存到回收站
    const { encrypted, iv } = encrypt(decryptedText);
    await db.insert(recycleBin).values({
      id: crypto.randomUUID(),
      userId,
      originalSessionId: sessionId,
      encryptedContent: encrypted,
      iv: iv,
      clearedAt: new Date(),
      expiresAt: expiresAt,
      status: "available",
    });

    // 更新会话状态
    await db
      .update(sessions)
      .set({ status: "expired", updatedAt: new Date() })
      .where(eq(sessions.id, sessionId));

    // 清空内容
    const { encrypted: emptyEncrypted, iv: emptyIv } = encrypt("");
    await db
      .update(contents)
      .set({
        encryptedText: emptyEncrypted,
        iv: emptyIv,
        clearedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(contents.sessionId, sessionId));

    return NextResponse.json({
      success: true,
      recycled: true,
      wordCount: decryptedText.length,
    });
  } catch (error) {
    console.error("Failed to clear content:", error);
    return NextResponse.json(
      { error: "Failed to clear content" },
      { status: 500 },
    );
  }
}
