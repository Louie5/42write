import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sessions, contents } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { encrypt, decrypt } from "@/lib/encryption";

// 获取用户ID
function getUserId(request: NextRequest): string {
  return request.cookies.get("userId")?.value || "anonymous";
}

// 保存内容
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> },
) {
  try {
    const { sessionId } = await params;
    const body = await request.json();
    const { text, wordCount } = body;

    // 加密内容
    const { encrypted, iv } = encrypt(text);

    // 更新会话字数
    await db
      .update(sessions)
      .set({ wordCount, updatedAt: new Date() })
      .where(eq(sessions.id, sessionId));

    // 更新内容
    await db
      .update(contents)
      .set({
        encryptedText: encrypted,
        iv,
        updatedAt: new Date(),
      })
      .where(eq(contents.sessionId, sessionId));

    return NextResponse.json({
      saved: true,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to save content:", error);
    return NextResponse.json(
      { error: "Failed to save content" },
      { status: 500 },
    );
  }
}

// 获取内容
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> },
) {
  try {
    const { sessionId } = await params;

    const content = await db
      .select()
      .from(contents)
      .where(eq(contents.sessionId, sessionId))
      .then((rows) => rows[0]);

    if (!content) {
      return NextResponse.json({ error: "Content not found" }, { status: 404 });
    }

    // 解密内容返回给客户端
    const decryptedText = decrypt(content.encryptedText, content.iv);

    return NextResponse.json({
      ...content,
      text: decryptedText,
    });
  } catch (error) {
    console.error("Failed to fetch content:", error);
    return NextResponse.json(
      { error: "Failed to fetch content" },
      { status: 500 },
    );
  }
}
