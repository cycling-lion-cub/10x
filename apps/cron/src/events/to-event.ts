import { toContent, toDate } from "../contents/to-content.js";
import type { TourApiEvent } from "../tour-api/tour-api.service.js";

/** TourAPI의 행사를 우리 행사 테이블의 칸에 맞춥니다. */
export function toEvent(item: TourApiEvent) {
  return {
    ...toContent(item),
    startDate: toDate(item.eventstartdate),
    endDate: item.eventenddate ? toDate(item.eventenddate) : null,
  };
}

export type CollectedEvent = ReturnType<typeof toEvent>;
