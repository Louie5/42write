import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// 获取用户ID
function getUserId(request: NextRequest): string {
  return request.cookies.get("userId")?.value || "";
}

// 获取历史记录
export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request);

    const history = await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(sessions.createdAt);

    return NextResponse.json(history);
  } catch (error) {
    console.error("Failed to fetch history:", error);
    return NextResponse.json(
      { error: "Failed to fetch history" },
      { status: 500 },
    );
  }
}
