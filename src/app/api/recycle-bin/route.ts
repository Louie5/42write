import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recycleBin, sessions, contents } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { encrypt, decrypt } from "@/lib/encryption";
import { v4 as uuidv4 } from "uuid";

// 获取用户ID
function getUserId(request: NextRequest): string {
  return request.cookies.get("userId")?.value || "";
}

// 获取回收站列表
export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request);

    // 只显示可恢复的项目
    const items = await db
      .select()
      .from(recycleBin)
      .where(
        and(eq(recycleBin.userId, userId), eq(recycleBin.status, "available")),
      )
      .orderBy(recycleBin.clearedAt);

    // 解密内容预览（只显示前50字）
    const itemsWithPreview = items.map((item) => ({
      ...item,
      preview: item.encryptedContent
        ? decrypt(item.encryptedContent, item.iv).slice(0, 50)
        : "",
    }));

    return NextResponse.json(itemsWithPreview);
  } catch (error) {
    console.error("Failed to fetch recycle bin:", error);
    return NextResponse.json(
      { error: "Failed to fetch recycle bin" },
      { status: 500 },
    );
  }
}

// 恢复内容到新会话
export async function POST(request: NextRequest) {
  try {
    const userId = getUserId(request);
    const body = await request.json();
    const { recycleBinId } = body;

    // 获取要恢复的内容
    const item = await db
      .select()
      .from(recycleBin)
      .where(
        and(eq(recycleBin.id, recycleBinId), eq(recycleBin.userId, userId)),
      )
      .then((rows) => rows[0]);

    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    if (item.status === "expired" || item.status === "recovered") {
      return NextResponse.json(
        { error: "Item is not available" },
        { status: 400 },
      );
    }

    // 解密内容
    const content = decrypt(item.encryptedContent, item.iv);

    // 创建新会话
    const newSessionId = uuidv4();
    await db.insert(sessions).values({
      id: newSessionId,
      userId,
      title: `恢复于 ${new Date().toLocaleString("zh-CN")}`,
      duration: 300, // 默认5分钟
      status: "active",
      wordCount: content.length,
    });

    // 为新会话创建内容记录
    const { encrypted, iv } = encrypt(content);
    await db.insert(contents).values({
      id: uuidv4(),
      sessionId: newSessionId,
      encryptedText: encrypted,
      iv: iv,
    });

    // 标记原项目为已恢复
    await db
      .update(recycleBin)
      .set({ status: "recovered" })
      .where(eq(recycleBin.id, recycleBinId));

    return NextResponse.json({
      success: true,
      sessionId: newSessionId,
    });
  } catch (error) {
    console.error("Failed to recover:", error);
    return NextResponse.json({ error: "Failed to recover" }, { status: 500 });
  }
}

// 永久删除回收站项目
export async function DELETE(request: NextRequest) {
  try {
    const userId = getUserId(request);
    const body = await request.json();
    const { recycleBinId } = body;

    await db
      .delete(recycleBin)
      .where(
        and(eq(recycleBin.id, recycleBinId), eq(recycleBin.userId, userId)),
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
