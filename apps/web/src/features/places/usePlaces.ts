import { useInfiniteQuery } from "@tanstack/react-query";
import { type Lang, PlacesDocument } from "../../graphql/generated/graphql";
import { request } from "../../graphql/request";

/** 여행지 목록을 한 페이지씩 이어 받습니다. */
export function usePlaces(lang: Lang, search: string) {
  return useInfiniteQuery({
    queryKey: ["places", lang, search],
    queryFn: ({ pageParam }) =>
      request(PlacesDocument, { lang, search, after: pageParam }),
    initialPageParam: null as string | null,
    // null을 돌려주면 더 받을 것이 없다는 뜻입니다.
    getNextPageParam: ({ places: { pageInfo } }) =>
      pageInfo.hasNextPage ? pageInfo.endCursor : null,
  });
}
