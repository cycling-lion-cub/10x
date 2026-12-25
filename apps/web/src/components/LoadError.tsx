import type { UseInfiniteQueryResult } from "@tanstack/react-query";

/** 목록을 한 번도 받지 못했을 때의 안내와 다시 시도 버튼입니다. */
export function LoadError({
  query,
  name,
}: {
  query: UseInfiniteQueryResult;
  /** 안내 문구에 들어갈 이름. 예: places */
  name: string;
}) {
  return (
    <div role="alert">
      <p>We couldn’t load the {name}.</p>
      <button
        type="button"
        disabled={query.isFetching}
        onClick={() => query.refetch()}
      >
        Try again
      </button>
    </div>
  );
}
