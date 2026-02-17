"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Trash2,
  RotateCcw,
  Clock,
  ArrowLeft,
  Loader2,
  PenLine,
} from "lucide-react";

interface RecycleBinItem {
  id: string;
  originalSessionId: string;
  clearedAt: string;
  expiresAt: string;
  status: string;
  preview: string;
}

export default function RecycleBinPage() {
  const [items, setItems] = useState<RecycleBinItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recoveringId, setRecoveringId] = useState<string | null>(null);

  useEffect(() => {
    fetchRecycleBin();
  }, []);

  const fetchRecycleBin = async () => {
    try {
      const res = await fetch("/api/recycle-bin");
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "获取失败");
      }
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error("Failed to fetch recycle bin:", err);
      setError("无法连接数据库，请检查网络");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecover = async (id: string) => {
    setRecoveringId(id);
    try {
      const res = await fetch("/api/recycle-bin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recycleBinId: id }),
      });
      if (res.ok) {
        fetchRecycleBin();
        alert("恢复成功！可以在写作页面继续编辑。");
      } else {
        const data = await res.json();
        alert(data.error || "恢复失败");
      }
    } catch (error) {
      console.error("Failed to recover:", error);
      alert("无法连接数据库，请检查网络");
    } finally {
      setRecoveringId(null);
    }
  };

  const getRemainingDays = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1">
              <ArrowLeft className="w-4 h-4" />
              返回
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-red-100 rounded-lg">
            <Trash2 className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">回收站</h1>
            <p className="text-sm text-gray-500">{items.length} 条可恢复内容</p>
          </div>
        </div>

        {error ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-red-500 mb-2">{error}</p>
              <p className="text-sm text-gray-400 mb-4">
                请确保网络连接正常，或数据库配置正确
              </p>
              <Button
                onClick={() => {
                  setError(null);
                  setIsLoading(true);
                  fetchRecycleBin();
                }}
              >
                重试
              </Button>
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-lg mb-2">回收站为空</p>
              <p className="text-sm text-gray-400 mb-6">
                超时清除的内容会在这里保存 7 天
              </p>
              <Link href="/writer">
                <Button className="gap-2">
                  <PenLine className="w-4 h-4" />
                  开始写作
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const remainingDays = getRemainingDays(item.expiresAt);
              const isExpiringSoon = remainingDays <= 1;

              return (
                <Card
                  key={item.id}
                  className={`hover:shadow-md transition-shadow duration-200 ${
                    isExpiringSoon ? "border-red-200" : ""
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-gray-500">
                          写作于{" "}
                          {new Date(item.clearedAt).toLocaleString("zh-CN")}
                        </p>
                        {item.preview && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2 bg-gray-50 p-2 rounded">
                            {item.preview}
                          </p>
                        )}
                      </div>
                      <div
                        className={`flex items-center gap-1 text-sm ${
                          isExpiringSoon ? "text-red-500" : "text-gray-500"
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        {remainingDays > 0 ? (
                          <span>剩余 {remainingDays} 天</span>
                        ) : (
                          <span className="text-red-500 font-medium">
                            即将过期
                          </span>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex justify-end">
                      <Button
                        variant={isExpiringSoon ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleRecover(item.id)}
                        disabled={
                          item.status === "expired" || recoveringId === item.id
                        }
                        className="gap-2"
                      >
                        {recoveringId === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <RotateCcw className="w-4 h-4" />
                        )}
                        {item.status === "expired" ? "已过期" : "恢复内容"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
