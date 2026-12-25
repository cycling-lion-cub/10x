import Link from "next/link";
import type { ReactNode } from "react";

import * as styles from "./Card.css";
import { CardImage } from "./CardImage";

/** 카드를 격자로 늘어놓는 목록입니다. 안에 Card를 넣습니다. */
export function CardList({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}

/** 여행지와 행사가 함께 쓰는 카드입니다. 한쪽에만 있는 내용은 children으로 넣습니다. */
export function Card({
  href,
  title,
  address,
  thumbnailUrl,
  children,
}: {
  /** 카드를 누르면 갈 주소. 상세 화면이 아직 없는 여행지는 넣지 않습니다. */
  href?: string;
  title: string;
  address: string | null;
  thumbnailUrl: string | null;
  children?: ReactNode;
}) {
  return (
    <li className={styles.card}>
      <CardImage url={thumbnailUrl} />
      <div className={styles.content}>
        <h2 className={styles.title}>
          {href ? (
            <Link className={styles.link} href={href}>
              {title}
            </Link>
          ) : (
            title
          )}
        </h2>
        {children}
        {address && <p className={styles.address}>{address}</p>}
      </div>
    </li>
  );
}
