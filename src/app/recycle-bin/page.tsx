"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, RotateCcw, Clock } from "lucide-react";

interface RecycleBinItem {
  id: string;
  originalSessionId: string;
  clearedAt: string;
  expiresAt: string;
  status: string;
}

export default function RecycleBinPage() {
  const [items, setItems] = useState<RecycleBinItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecycleBin();
  }, []);

  const fetchRecycleBin = async () => {
    try {
      const res = await fetch("/api/recycle-bin");
      const data = await res.json();
      setItems(data);
    } catch (error) {
      console.error("Failed to fetch recycle bin:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecover = async (id: string) => {
    try {
      await fetch(`/api/recycle-bin/${id}/recover`, {
        method: "POST",
      });
      // 刷新列表
      fetchRecycleBin();
    } catch (error) {
      console.error("Failed to recover:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Trash2 className="w-6 h-6" />
          <h1 className="text-2xl font-bold">回收站</h1>
        </div>

        {items.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">回收站为空</p>
              <p className="text-sm text-gray-400 mt-2">
                超时清除的内容会在这里保存 7 天
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">
                      写作于 {new Date(item.clearedAt).toLocaleString("zh-CN")}
                    </CardTitle>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      {new Date(item.expiresAt) > new Date() ? (
                        <span>
                          剩余{" "}
                          {Math.ceil(
                            (new Date(item.expiresAt).getTime() - Date.now()) /
                              (1000 * 60 * 60 * 24)
                          )}{" "}
                          天
                        </span>
                      ) : (
                        <span className="text-red-500">已过期</span>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRecover(item.id)}
                      disabled={item.status === "expired"}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      恢复
                    </Button>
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
