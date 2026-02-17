"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Clock,
  FileText,
  Loader2,
  PenLine,
  History,
} from "lucide-react";

interface HistoryItem {
  id: string;
  title: string;
  duration: number;
  wordCount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "获取失败");
      }
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
      setError("无法连接数据库，请检查网络");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} 分钟`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
            进行中
          </span>
        );
      case "expired":
        return (
          <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
            已超时
          </span>
        );
      case "completed":
        return (
          <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
            已完成
          </span>
        );
      case "archived":
        return (
          <span className="text-xs font-medium bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full">
            已归档
          </span>
        );
      default:
        return null;
    }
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
          <div className="p-2 bg-slate-100 rounded-lg">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">写作历史</h1>
            <p className="text-sm text-gray-500">{items.length} 条记录</p>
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
                  fetchHistory();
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
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-lg mb-2">暂无写作历史</p>
              <p className="text-sm text-gray-400 mb-6">开始你的第一次写作吧</p>
              <Link href="/writer">
                <Button className="gap-2">
                  <PenLine className="w-4 h-4" />
                  开始写作
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <Card
                key={item.id}
                className="hover:shadow-md transition-shadow duration-200"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base font-medium">
                        {item.title || "无标题"}
                      </CardTitle>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                    {getStatusBadge(item.status)}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatDuration(item.duration)}
                      </span>
                      <span>{item.wordCount} 字</span>
                    </div>
                    {item.status === "expired" && (
                      <Link href="/recycle-bin">
                        <Button variant="outline" size="sm">
                          查看回收站
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
