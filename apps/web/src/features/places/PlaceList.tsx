"use client";

import Link from "next/link";

import { PlaceImage } from "./PlaceImage";
import * as styles from "./PlaceList.css";
import { usePlaces } from "./usePlaces";

export function PlaceList({ search }: { search: string }) {
  const {
    data,
    isPending,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = usePlaces("EN", search);

  if (isPending) return <p>Loading places…</p>;

  // 한 번도 받지 못했을 때입니다. "더 보기"에서 실패하면 이미 받은 카드를 남깁니다.
  if (!data) {
    return (
      <div role="alert">
        <p>We couldn’t load the places.</p>
        <button type="button" disabled={isFetching} onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  }

  const places = data.pages.flatMap((page) => page.places.edges);

  if (places.length === 0) {
    return (
      <div role="status">
        <p>{search ? `No places match “${search}”.` : "No places yet."}</p>
        {search && <Link href="/places">Show all places</Link>}
      </div>
    );
  }

  return (
    <>
      <ul className={styles.list}>
        {places.map(({ node }) => (
          <li key={node.id} className={styles.card}>
            <PlaceImage url={node.thumbnailUrl} />
            <div className={styles.content}>
              <h2 className={styles.title}>{node.title}</h2>
              {node.address && <p className={styles.address}>{node.address}</p>}
            </div>
          </li>
        ))}
      </ul>
      {isError && <p role="alert">We couldn’t load more places.</p>}
      {hasNextPage && (
        <button
          type="button"
          disabled={isFetching}
          onClick={() => fetchNextPage()}
        >
          {isFetchingNextPage
            ? "Loading…"
            : isError
              ? "Try again"
              : "Load more"}
        </button>
      )}
    </>
  );
}
