import type { Metadata } from "next";
import { Navigation } from "@/components/layout/Navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "42write - 停笔即焚，沉浸式写作",
  description: "一款让你被迫持续写作的沉浸式写作工具",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <Navigation />
        <main>{children}</main>
      </body>
    </html>
  );
}
