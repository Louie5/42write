import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-bold mb-4">42write</h1>
        <p className="text-xl text-gray-600 mb-8">
          停笔即焚，沉浸式写作
        </p>
        <p className="text-gray-500 mb-8">
          一款让你被迫持续写作的"危险"工具，帮助对抗完美主义，快速进入心流状态。
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/writer"
            className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition"
          >
            开始写作
          </Link>
          <Link
            href="/recycle-bin"
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            回收站
          </Link>
        </div>
      </div>
    </main>
  );
}
