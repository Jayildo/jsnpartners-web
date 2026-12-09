import type { Metadata } from "next";
import "../globals.css";
import { instrument, pretendard } from "../fonts";

export const metadata: Metadata = {
  title: { default: "관리자 | JS & PARTNERS", template: "%s | 관리자" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ko" className={`${pretendard.variable} ${instrument.variable}`}>
      <body className="min-h-screen bg-[#f6f6f4] text-ink">{children}</body>
    </html>
  );
}
