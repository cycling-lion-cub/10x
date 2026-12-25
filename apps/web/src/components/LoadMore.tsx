import type { UseInfiniteQueryResult } from "@tanstack/react-query";

/** 목록 아래의 "더 보기" 버튼입니다. 실패하면 안내를 보여 주고, 더 받을 것이 없으면 사라집니다. */
export function LoadMore({
  query,
  name,
}: {
  query: UseInfiniteQueryResult;
  /** 안내 문구에 들어갈 이름. 예: places */
  name: string;
}) {
  const { isError, isFetching, isFetchingNextPage, hasNextPage } = query;

  return (
    <>
      {isError && <p role="alert">We couldn’t load more {name}.</p>}
      {hasNextPage && (
        <button
          type="button"
          disabled={isFetching}
          onClick={() => query.fetchNextPage()}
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
