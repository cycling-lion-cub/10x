import { useQuery } from "@tanstack/react-query";
import { EventDocument, type Lang } from "../../graphql/generated/graphql";
import { request } from "../../graphql/request";

/** 행사 하나의 상세를 받습니다. 없는 행사이거나 고른 언어의 번역이 없으면 event가 null입니다. */
export function useEvent(id: string, lang: Lang) {
  return useQuery({
    queryKey: ["event", lang, id],
    queryFn: () => request(EventDocument, { id, lang }),
  });
}
