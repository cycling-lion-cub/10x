import { useInfiniteQuery } from "@tanstack/react-query";
import { EventsDocument, type Lang } from "../../graphql/generated/graphql";
import { request } from "../../graphql/request";

/** 행사 목록을 한 페이지씩 이어 받습니다. includeEnded가 true이면 끝난 행사도 뒤쪽에 들어 있습니다. */
export function useEvents(lang: Lang, includeEnded: boolean) {
  return useInfiniteQuery({
    queryKey: ["events", lang, includeEnded],
    queryFn: ({ pageParam }) =>
      request(EventsDocument, { lang, includeEnded, after: pageParam }),
    initialPageParam: null as string | null,
    // null을 돌려주면 더 받을 것이 없다는 뜻입니다.
    getNextPageParam: ({ events: { pageInfo } }) =>
      pageInfo.hasNextPage ? pageInfo.endCursor : null,
  });
}
