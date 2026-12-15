import type { Metadata } from "next";
import { Montserrat, Noto_Sans_KR, Song_Myung } from "next/font/google";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  weight: ["400", "500", "700"],
  display: "swap",
});

const songMyung = Song_Myung({
  variable: "--font-song-myung",
  weight: "400",
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  weight: "900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "핑사주",
  description: "가입 없이 보는 무료 연애 사주",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body
        className={`${notoSansKr.variable} ${songMyung.variable} ${montserrat.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
