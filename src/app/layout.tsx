import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "핑사주",
  description: "가입 없이 보는 무료 연애 사주",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
