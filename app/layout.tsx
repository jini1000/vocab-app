import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "영단어 암기장",
  description: "영어 단어를 쉽게 입력하고 카드로 학습하는 암기 앱",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "영단어 암기장",
    startupImage: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#3b82f6",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full flex flex-col bg-[#f0f4ff]">{children}</body>
    </html>
  );
}
