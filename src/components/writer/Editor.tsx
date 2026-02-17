"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  CloudOff,
  Cloud,
} from "lucide-react";

interface EditorProps {
  sessionId: string;
  onContentChange?: (content: string, wordCount: number) => void;
  onClear?: () => void;
}

export function Editor({ sessionId, onContentChange, onClear }: EditorProps) {
  const [content, setContent] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const clearTriggeredRef = useRef(false);
  const lastSavedContentRef = useRef("");

  // 计算字数
  const countWords = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    const chineseChars = (trimmed.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishWords = trimmed
      .replace(/[\u4e00-\u9fa5]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
    return chineseChars + englishWords;
  }, []);

  // 保存内容到服务器
  const saveContent = useCallback(
    async (text: string) => {
      // 如果内容没变，不保存
      if (text === lastSavedContentRef.current) {
        setSaveStatus("saved");
        return;
      }

      setSaveStatus("saving");
      setError(null);
      try {
        const count = countWords(text);
        const res = await fetch(`/api/content/${sessionId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, wordCount: count }),
        });
        if (!res.ok) throw new Error("保存失败");
        lastSavedContentRef.current = text;
        setSaveStatus("saved");
        onContentChange?.(text, count);
      } catch (err) {
        console.error("Failed to save:", err);
        setSaveStatus("error");
        setError("保存失败");
      }
    },
    [sessionId, countWords, onContentChange],
  );

  // 内容变化处理
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newContent = e.target.value;
      setContent(newContent);
      const count = countWords(newContent);
      setWordCount(count);

      // 防抖保存
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      setSaveStatus("saving");
      saveTimeoutRef.current = setTimeout(() => {
        saveContent(newContent);
      }, 1500); // 1.5秒防抖
    },
    [countWords, saveContent],
  );

  // 清除内容（超时触发）
  const clearContent = useCallback(async () => {
    if (clearTriggeredRef.current) return;
    clearTriggeredRef.current = true;

    try {
      await fetch(`/api/content/${sessionId}/clear`, {
        method: "POST",
      });
      onClear?.();
    } catch (err) {
      console.error("Failed to clear:", err);
    }
  }, [sessionId, onClear]);

  // 暴露清除方法给父组件
  useEffect(() => {
    const handleClear = () => clearContent();
    window.addEventListener("clear-session", handleClear);
    return () => window.removeEventListener("clear-session", handleClear);
  }, [clearContent]);

  // 加载已有内容
  useEffect(() => {
    const loadContent = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/content/${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.text) {
            setContent(data.text);
            lastSavedContentRef.current = data.text;
            const count = countWords(data.text);
            setWordCount(count);
            onContentChange?.(data.text, count);
          }
        }
      } catch (err) {
        console.error("Failed to load content:", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadContent();
  }, [sessionId, countWords, onContentChange]);

  // 自动聚焦编辑器
  useEffect(() => {
    if (!isLoading) {
      textareaRef.current?.focus();
    }
  }, [isLoading]);

  // 清理
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // 保存状态显示
  const getStatusDisplay = () => {
    switch (saveStatus) {
      case "saving":
        return (
          <span className="flex items-center gap-1.5">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
            <span>保存中...</span>
          </span>
        );
      case "saved":
        return (
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>已保存</span>
          </span>
        );
      case "error":
        return (
          <span className="flex items-center gap-1.5 text-red-500">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 text-gray-400">
            <Cloud className="w-3.5 h-3.5" />
            <span>就绪</span>
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* 编辑区域 */}
      <div className="flex-1 relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              <span className="text-sm text-gray-500">加载中...</span>
            </div>
          </div>
        )}
        <Textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          placeholder="开始写作... 让文字自由流淌"
          className="h-full resize-none border-0 text-lg leading-relaxed focus-visible:ring-0 p-6 bg-transparent"
          style={{
            fontFamily: '"Noto Serif SC", "Songti SC", serif',
          }}
        />
      </div>

      {/* 底部状态栏 */}
      <div className="flex items-center justify-between px-6 py-3 border-t bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center gap-2 text-sm">
          {getStatusDisplay()}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            {wordCount.toLocaleString()} 字
          </span>
          {wordCount > 0 && (
            <span className="text-xs text-gray-400">
              {Math.ceil(wordCount / 5)} 分钟阅读
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
