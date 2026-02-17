"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface CountdownTimerProps {
  duration: number; // 秒
  onTimeout: () => void;
  onTick?: (remaining: number) => void;
  isActive: boolean;
}

export function CountdownTimer({
  duration,
  onTimeout,
  onTick,
  isActive,
}: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(duration);
  const [isRunning, setIsRunning] = useState(isActive);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // 同步服务端时间
  useEffect(() => {
    const syncTime = async () => {
      try {
        const res = await fetch("/api/timer/sync");
        const data = await res.json();
        // 可以使用服务端时间进行校准
        console.log("Server time:", data.serverTime);
      } catch (error) {
        console.error("Failed to sync time:", error);
      }
    };
    syncTime();
    const interval = setInterval(syncTime, 60000); // 每分钟同步
    return () => clearInterval(interval);
  }, []);

  // 开始倒计时
  useEffect(() => {
    if (!isRunning || remaining <= 0) return;

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        onTick?.(next);
        if (next <= 0) {
          setIsRunning(false);
          onTimeout();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, remaining, onTimeout, onTick]);

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // 进度百分比
  const progress = ((duration - remaining) / duration) * 100;

  // 颜色和效果
  const getTheme = () => {
    if (progress < 50) {
      return {
        color: "text-emerald-500",
        glow: "shadow-emerald-500/20",
        track: "text-emerald-100",
      };
    }
    if (progress < 80) {
      return {
        color: "text-amber-500",
        glow: "shadow-amber-500/20",
        track: "text-amber-100",
      };
    }
    return {
      color: "text-red-500",
      glow: "shadow-red-500/30",
      track: "text-red-100",
    };
  };

  const theme = getTheme();
  const isUrgent = progress >= 80;

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className={`relative w-36 h-36 transition-all duration-500 ${
          isUrgent ? "scale-110" : ""
        }`}
      >
        {/* 发光背景 */}
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-br from-current to-transparent opacity-20 blur-xl ${theme.color} ${
            isUrgent ? "animate-pulse" : ""
          }`}
        />

        <svg
          className="w-full h-full transform -rotate-90"
          viewBox="0 0 100 100"
        >
          {/* 背景轨道 */}
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            className={theme.track}
          />
          {/* 进度轨道 */}
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 42}
            strokeDashoffset={2 * Math.PI * 42 * (1 - progress / 100)}
            className={`${theme.color} transition-all duration-1000 ease-linear`}
            style={{
              filter: isUrgent ? "drop-shadow(0 0 6px currentColor)" : "none",
            }}
          />
        </svg>

        {/* 时间显示 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`text-3xl font-bold tracking-wider ${theme.color} ${
              isUrgent ? "animate-pulse" : ""
            }`}
          >
            {formatTime(remaining)}
          </span>
          <span className="text-xs text-gray-400 mt-1">剩余时间</span>
        </div>
      </div>

      {/* 状态指示 */}
      {isUrgent && (
        <div className="mt-4 flex items-center gap-2 text-red-500 text-sm animate-pulse">
          <span className="w-2 h-2 bg-red-500 rounded-full" />
          <span>时间紧迫</span>
        </div>
      )}
    </div>
  );
}
