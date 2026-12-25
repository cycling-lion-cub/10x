"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import * as styles from "./Tabs.css";

// 이름과 주소는 임시입니다.
const TABS = [
  { name: "Recommended", path: "/", searchable: false },
  { name: "Places", path: "/places", searchable: true },
  { name: "Events", path: "/events", searchable: true },
  { name: "Companions", path: "/companions", searchable: false },
];

/** 모든 화면 위에 보이는 탭입니다. */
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
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Main">
      {TABS.map(({ name, path, searchable }) => (
        <Link
          key={path}
          className={styles.tab}
          // 여행지와 행사 탭을 오갈 때는 검색어를 넘겨줍니다.
          href={
            searchable && search ? { pathname: path, query: { search } } : path
          }
          aria-current={pathname === path ? "page" : undefined}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
