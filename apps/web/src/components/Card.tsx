import type { ReactNode } from "react";

import * as styles from "./Card.css";
import { CardImage } from "./CardImage";

/** 카드를 격자로 늘어놓는 목록입니다. 안에 Card를 넣습니다. */
export function CardList({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}

/** 여행지와 행사가 함께 쓰는 카드입니다. 한쪽에만 있는 내용은 children으로 넣습니다. */
export function Card({
  title,
  address,
  thumbnailUrl,
  children,
}: {
  title: string;
  address: string | null;
  thumbnailUrl: string | null;
  children?: ReactNode;
}) {
  return (
    <li className={styles.card}>
      <CardImage url={thumbnailUrl} />
      <div className={styles.content}>
        <h2 className={styles.title}>{title}</h2>
        {children}
        {address && <p className={styles.address}>{address}</p>}
      </div>
    </li>
  );
}
