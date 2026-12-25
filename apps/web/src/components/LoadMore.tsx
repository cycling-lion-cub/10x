import type { UseInfiniteQueryResult } from "@tanstack/react-query";

import { MESSAGES } from "../lang/messages";
import { useLang } from "../lang/useLang";

/** 목록 아래의 "더 보기" 버튼입니다. 실패하면 안내를 보여 주고, 더 받을 것이 없으면 사라집니다. */
export function LoadMore({
  query,
  kind,
}: {
  query: UseInfiniteQueryResult;
  /** 어느 목록의 문구를 쓸지 정합니다. */
  kind: "places" | "events";
}) {
  const messages = MESSAGES[useLang()];
  const { isError, isFetching, isFetchingNextPage, hasNextPage } = query;

  return (
    <>
      {isError && <p role="alert">{messages[kind].loadMoreError}</p>}
      {hasNextPage && (
        <button
          type="button"
          disabled={isFetching}
          onClick={() => query.fetchNextPage()}
        >
          {isFetchingNextPage
            ? messages.loadingMore
            : isError
              ? messages.tryAgain
              : messages.loadMore}
        </button>
      )}
    </>
  );
}
