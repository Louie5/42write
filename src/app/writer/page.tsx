"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Editor } from "@/components/writer/Editor";
import { CountdownTimer } from "@/components/writer/CountdownTimer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DURATION_OPTIONS = [
  { label: "5 分钟", value: 5 * 60 },
  { label: "15 分钟", value: 15 * 60 },
  { label: "30 分钟", value: 30 * 60 },
  { label: "60 分钟", value: 60 * 60 },
];

export default function WriterPage() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [duration, setDuration] = useState(DURATION_OPTIONS[0].value);
  const [isStarted, setIsStarted] = useState(false);
  const [showRecycleBinNotice, setShowRecycleBinNotice] = useState(false);

  // 创建新会话
  const createSession = async () => {
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duration }),
      });
      const data = await res.json();
      setSessionId(data.sessionId);
      setIsStarted(true);
    } catch (error) {
      console.error("Failed to create session:", error);
    }
  };

  // 超时处理
  const handleTimeout = useCallback(async () => {
    if (!sessionId) return;
    setShowRecycleBinNotice(true);
    // 延迟跳转到回收站
    setTimeout(() => {
      router.push("/recycle-bin");
    }, 2000);
  }, [sessionId, router]);

  // 还未开始写作，显示时长选择
  if (!isStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">开始写作</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">选择写作时长</label>
              <div className="grid grid-cols-2 gap-2">
                {DURATION_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    variant={duration === option.value ? "default" : "outline"}
                    onClick={() => setDuration(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
            <Button onClick={createSession} className="w-full" size="lg">
              开始写作
            </Button>
            <p className="text-xs text-center text-gray-500">
              倒计时结束后，当前内容将被清除并保存到回收站
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {showRecycleBinNotice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-sm">
            <CardContent className="pt-6 text-center">
              <p className="text-lg mb-2">内容已保存到回收站</p>
              <p className="text-sm text-gray-500">正在跳转到回收站...</p>
            </CardContent>
          </Card>
        </div>
      )}
      <div className="flex-1 flex">
        {/* 左侧计时器 */}
        <div className="w-48 border-r p-4 flex flex-col items-center bg-gray-50">
          <CountdownTimer
            duration={duration}
            onTimeout={handleTimeout}
            isActive={isStarted}
          />
          <div className="mt-4 text-sm text-gray-500 text-center">
            专注写作<br />不要回头修改
          </div>
        </div>
        {/* 右侧编辑器 */}
        <div className="flex-1">
          {sessionId && <Editor sessionId={sessionId} />}
        </div>
      </div>
    </div>
  );
}
