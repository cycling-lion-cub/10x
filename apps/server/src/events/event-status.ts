import { registerEnumType } from "@nestjs/graphql";

export enum EventStatus {
  UPCOMING = "UPCOMING",
  ONGOING = "ONGOING",
  ENDED = "ENDED",
}

registerEnumType(EventStatus, {
  name: "EventStatus",
  description: "행사의 진행 상태. 한국 날짜로 판정합니다",
  valuesMap: {
    UPCOMING: { description: "예정" },
    ONGOING: { description: "진행 중" },
    ENDED: { description: "종료" },
  },
});

const KOREA_OFFSET = 9 * 60 * 60 * 1000;

/** 오늘의 한국 날짜입니다. 예: 2026-12-25 */
export function getKoreaToday(): string {
  return new Date(Date.now() + KOREA_OFFSET).toISOString().slice(0, 10);
}

/** 날짜는 모두 2026-12-25 형식이라 글자 그대로 비교합니다. */
export function getEventStatus(
  { startDate, endDate }: { startDate: string; endDate: string | null },
  today: string,
): EventStatus {
  if (today < startDate) return EventStatus.UPCOMING;
  // 종료일이 없으면 시작일 하루만 진행합니다.
  return today <= (endDate ?? startDate)
    ? EventStatus.ONGOING
    : EventStatus.ENDED;
}
