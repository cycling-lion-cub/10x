import type { Metadata } from "next";
import { Header } from "../../components/Header";
import { LANGS } from "../../lang/lang";
import "../global.css";
import { Providers } from "../providers";

export const metadata: Metadata = {
  title: "Nori",
};

// 아래 언어의 주소만 만들고, /ja처럼 지원하지 않는 언어는 "찾을 수 없음"으로 보냅니다.
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const dynamicParams = false;

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  return (
    <html lang={(await params).lang}>
      <body>
        <Header />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
