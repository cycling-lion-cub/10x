import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import { isLang, LANGS } from "../../lang/lang";
import "../global.css";
import { Providers } from "../providers";

export const metadata: Metadata = {
  title: "Nori",
};

// 미리 만들어 두는 화면은 아래 언어만 있고, /ja처럼 지원하지 않는 언어는 "찾을 수 없음"으로 보냅니다.
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const dynamicParams = false;

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  // 위의 dynamicParams는 요청할 때마다 만드는 화면(목록, 상세)을 막지 못해서 한 번 더 확인합니다.
  if (!isLang(lang)) notFound();

  return (
    <html lang={lang}>
      <body>
        <Header />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
