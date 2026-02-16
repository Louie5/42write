"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface EditorProps {
  sessionId: string;
  onContentChange?: (content: string, wordCount: number) => void;
  onClear?: () => void;
}

export function Editor({ sessionId, onContentChange, onClear }: EditorProps) {
  const [content, setContent] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout>();

  // 计算字数
  const countWords = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    // 中文字符算1个词，英文单词按空格分割
    const chineseChars = (trimmed.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishWords = trimmed
      .replace(/[\u4e00-\u9fa5]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
    return chineseChars + englishWords;
  }, []);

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
      setIsSaving(true);
      saveTimeoutRef.current = setTimeout(async () => {
        try {
          await fetch(`/api/content/${sessionId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: newContent, wordCount: count }),
          });
        } catch (error) {
          console.error("Failed to save content:", error);
        } finally {
          setIsSaving(false);
        }
      }, 1000);

      onContentChange?.(newContent, count);
    },
    [sessionId, countWords, onContentChange]
  );

  // 自动聚焦编辑器
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  // 清理
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 relative">
        <Textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          placeholder="开始写作... 让文字自由流淌"
          className="h-full resize-none border-0 text-lg leading-relaxed focus-visible:ring-0 p-4"
          disabled={false}
        />
      </div>
      <div className="flex items-center justify-between px-4 py-2 border-t bg-gray-50">
        <span className="text-sm text-gray-500">
          {isSaving ? "保存中..." : "已保存"}
        </span>
        <span className="text-sm text-gray-500">{wordCount} 字</span>
      </div>
    </div>
  );
}
