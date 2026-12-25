"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { MESSAGES } from "../lang/messages";
import { useLang } from "../lang/useLang";
import * as styles from "./Tabs.css";

// 주소는 임시입니다. 주소 앞에 언어가 붙습니다. 예: /en/places
const TABS = [
  { name: "recommended", path: "", searchable: false },
  { name: "places", path: "/places", searchable: true },
  { name: "events", path: "/events", searchable: true },
  { name: "companions", path: "/companions", searchable: false },
] as const;

/** 화면을 고르는 탭입니다. */
export function Tabs() {
  // 미리 만들어 두는 화면에서는 주소의 검색어를 알 수 없어서, 그동안 검색어 없는 탭을 보여 줍니다.
  return (
    <Suspense fallback={<TabLinks search={null} />}>
      <TabLinksWithSearch />
    </Suspense>
  );
}

function TabLinksWithSearch() {
  return <TabLinks search={useSearchParams().get("search")} />;
}

function TabLinks({ search }: { search: string | null }) {
  const lang = useLang();
  const pathname = usePathname();
  const messages = MESSAGES[lang].tabs;

  return (
    <nav className={styles.nav} aria-label={messages.label}>
      {TABS.map(({ name, path, searchable }) => {
        const pathWithLang = `/${lang}${path}`;
        return (
          <Link
            key={path}
            className={styles.tab}
            // 여행지와 행사 탭을 오갈 때는 검색어를 넘겨줍니다.
            href={
              searchable && search
                ? { pathname: pathWithLang, query: { search } }
                : pathWithLang
            }
            aria-current={
              pathname === pathWithLang
                ? "page"
                : // 상세 화면에서도 그 탭이 선택된 채로 보입니다. 추천 탭은 모든 주소의 앞부분과 같아서 뺍니다.
                  path && pathname.startsWith(`${pathWithLang}/`)
                  ? "true"
                  : undefined
            }
          >
            {messages[name]}
          </Link>
        );
      })}
    </nav>
  );
}
