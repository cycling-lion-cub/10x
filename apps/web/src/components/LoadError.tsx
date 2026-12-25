import type { UseQueryResult } from "@tanstack/react-query";

import { MESSAGES } from "../lang/messages";
import { useLang } from "../lang/useLang";

/** 목록이나 상세를 한 번도 받지 못했을 때의 안내와 다시 시도 버튼입니다. */
export function LoadError({
  query,
  kind,
}: {
  query: Pick<UseQueryResult, "isFetching" | "refetch">;
  /** 어느 쪽의 문구를 쓸지 정합니다. */
  kind: "places" | "events";
}) {
  const messages = MESSAGES[useLang()];

  return (
    <div role="alert">
      <p>{messages[kind].loadError}</p>
      <button
        type="button"
        disabled={query.isFetching}
        onClick={() => query.refetch()}
      >
        {messages.tryAgain}
      </button>
    </div>
  );
}
