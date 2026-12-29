import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "翎语 · 彩虹多星球心象宇宙手账",
  description: "一本装着四颗彩虹星球的心象手账本——通过星球故事、多视角对话、心象画布与现实微行动，陪你温柔理解自己并走向真实世界。",
  icons: { icon: "/favicon.png", apple: "/logo.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" data-weather="rainbow" data-planet="rainbow" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
