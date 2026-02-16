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
  const intervalRef = useRef<NodeJS.Timeout>();
  const serverTimeRef = useRef<number>(0);

  // 同步服务端时间
  useEffect(() => {
    const syncTime = async () => {
      try {
        const res = await fetch("/api/timer/sync");
        const data = await res.json();
        serverTimeRef.current = new Date(data.serverTime).getTime();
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

  // 颜色渐变：绿 -> 黄 -> 红
  const getColor = () => {
    if (progress < 50) return "text-green-600";
    if (progress < 80) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-gray-200"
          />
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 56}
            strokeDashoffset={2 * Math.PI * 56 * (1 - progress / 100)}
            className={getColor()}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-3xl font-bold ${getColor()}`}>
            {formatTime(remaining)}
          </span>
        </div>
      </div>
    </div>
  );
}
