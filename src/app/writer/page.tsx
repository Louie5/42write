"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Editor } from "@/components/writer/Editor";
import { CountdownTimer } from "@/components/writer/CountdownTimer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, Flame } from "lucide-react";
import Link from "next/link";

const DURATION_OPTIONS = [
  { label: "5 分钟", value: 5 * 60, description: "快速写作" },
  { label: "15 分钟", value: 15 * 60, description: "短文创作" },
  { label: "30 分钟", value: 30 * 60, description: "深度写作" },
  { label: "60 分钟", value: 60 * 60, description: "长篇写作" },
];

export default function WriterPage() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [duration, setDuration] = useState(DURATION_OPTIONS[0].value);
  const [isStarted, setIsStarted] = useState(false);
  const [showRecycleBinNotice, setShowRecycleBinNotice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 创建新会话
  const createSession = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duration, autoStart: true }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "创建会话失败");
      }
      const data = await res.json();
      setSessionId(data.sessionId);
      setIsStarted(true);
    } catch (error) {
      console.error("Failed to create session:", error);
      alert("无法连接数据库，请检查网络后重试");
    } finally {
      setIsLoading(false);
    }
  };

  // 超时处理
  const handleTimeout = useCallback(async () => {
    if (!sessionId) return;
    setShowRecycleBinNotice(true);

    // 触发内容清除
    window.dispatchEvent(new CustomEvent("clear-session"));

    // 延迟跳转到回收站
    setTimeout(() => {
      router.push("/recycle-bin");
    }, 2000);
  }, [sessionId, router]);

  // 还示开始写作，显示时长选择
  if (!isStarted) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4 relative overflow-hidden">
        {/* 背景装饰 */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-red-50 to-transparent rounded-full blur-3xl opacity-50" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-amber-50 to-transparent rounded-full blur-3xl opacity-50" />
        </div>

        <Card className="w-full max-w-lg shadow-2xl">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Flame className="w-6 h-6 text-orange-500" />
              <CardTitle className="text-2xl">开始写作</CardTitle>
            </div>
            <p className="text-sm text-gray-500">选择时长，让文字自由流淌</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700">
                选择写作时长
              </label>
              <div className="grid grid-cols-2 gap-3">
                {DURATION_OPTIONS.map((option) => (
                  <div
                    key={option.value}
                    onClick={() => !isLoading && setDuration(option.value)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) =>
                      e.key === "Enter" &&
                      !isLoading &&
                      setDuration(option.value)
                    }
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                      duration === option.value
                        ? "border-slate-900 bg-slate-50 shadow-md"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <div className="font-medium text-lg">{option.label}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {option.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-amber-50 rounded-lg p-4 text-sm text-amber-800">
              <p className="font-medium mb-1">写作规则</p>
              <ul className="text-amber-700 space-y-1 text-xs">
                <li>• 倒计时结束后，当前内容将被清除</li>
                <li>• 清除的内容会保存到回收站 7 天</li>
                <li>• 只管写，别回头修改</li>
              </ul>
            </div>

            <Button
              onClick={createSession}
              className="w-full h-12 text-lg"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
              {isLoading ? "创建中..." : "开始写作"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col">
      {showRecycleBinNotice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
          <Card className="w-full max-w-sm mx-4">
            <CardContent className="pt-6 text-center">
              <Flame className="w-12 h-12 mx-auto text-orange-500 mb-4" />
              <p className="text-lg font-medium mb-2">内容已保存到回收站</p>
              <p className="text-sm text-gray-500">正在跳转到回收站...</p>
            </CardContent>
          </Card>
        </div>
      )}
      <div className="flex-1 flex">
        {/* 左侧计时器 */}
        <div className="w-56 border-r p-6 flex flex-col items-center bg-gradient-to-b from-gray-50 to-white">
          <CountdownTimer
            duration={duration}
            onTimeout={handleTimeout}
            isActive={isStarted}
          />
          <div className="mt-6 text-sm text-gray-500 text-center space-y-2">
            <p className="font-medium text-gray-700">专注写作</p>
            <p>不要回头修改</p>
            <p className="text-xs text-gray-400">时间到自动清除</p>
          </div>
          <Link href="/" className="mt-auto pt-6">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              返回首页
            </Button>
          </Link>
        </div>
        {/* 右侧编辑器 */}
        <div className="flex-1">
          {sessionId && (
            <Editor
              sessionId={sessionId}
              onClear={() => {
                setShowRecycleBinNotice(true);
                setTimeout(() => router.push("/recycle-bin"), 2000);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
