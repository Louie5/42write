import Link from "next/link";
import { PenLine, Trash2, History, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-amber-100 to-transparent rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-gradient-to-br from-blue-100 to-transparent rounded-full blur-3xl opacity-50" />
      </div>

      <div className="max-w-2xl text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-full text-sm mb-6">
          <Sparkles className="w-4 h-4" />
          停笔即焚，沉浸式写作
        </div>

        <h1 className="text-5xl font-bold mb-4 tracking-tight">
          42<span className="text-amber-600">write</span>
        </h1>

        <p className="text-xl text-gray-600 mb-4 font-medium">
          一款让你被迫持续写作的&quot;危险&quot;工具
        </p>

        <p className="text-gray-500 mb-10 max-w-md mx-auto leading-relaxed">
          帮助对抗完美主义，快速进入心流状态。
          <br />
          <span className="text-sm">
            时间到，内容自动清除。只管写，别回头。
          </span>
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/writer"
            className="group flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1"
          >
            <PenLine className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="font-medium">开始写作</span>
          </Link>

          <div className="flex gap-3 justify-center">
            <Link
              href="/history"
              className="flex items-center gap-2 px-5 py-4 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
            >
              <History className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700">历史</span>
            </Link>

            <Link
              href="/recycle-bin"
              className="flex items-center gap-2 px-5 py-4 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
            >
              <Trash2 className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700">回收站</span>
            </Link>
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-12">
          超时内容会在回收站保存 7 天
        </p>
      </div>
    </div>
  );
}
