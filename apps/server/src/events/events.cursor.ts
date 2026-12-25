import { EventStatus, getEventStatus } from "./event-status.js";

/**
 * 행사 목록에서 한 항목의 위치입니다.
 * 이어 받는 동안 한국 날짜가 바뀌어도 순서가 같도록, 첫 요청의 날짜(today)도 담습니다.
 */
export type EventCursor = {
  today: string;
  /** 진행 중 0, 예정 1, 종료 2 */
  rank: number;
  /** 시작일이 오늘에서 며칠 떨어져 있는지 */
  distance: number;
  id: string;
};

const RANK = {
  [EventStatus.ONGOING]: 0,
  [EventStatus.UPCOMING]: 1,
  [EventStatus.ENDED]: 2,
};
const DAY = 24 * 60 * 60 * 1000;
const CURSOR =
  /^(\d{4}-\d{2}-\d{2})\|([0-2])\|(\d{1,7})\|([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i;

export function encodeEventCursor(
  event: { id: string; startDate: string; endDate: string | null },
  today: string,
): string {
  const rank = RANK[getEventStatus(event, today)];
  const distance =
    Math.abs(Date.parse(event.startDate) - Date.parse(today)) / DAY;
  return Buffer.from([today, rank, distance, event.id].join("|")).toString(
    "base64url",
  );
}

/** 우리가 만든 커서가 아니면 null을 돌려줍니다. */
export function decodeEventCursor(value: string): EventCursor | null {
  const match = CURSOR.exec(Buffer.from(value, "base64url").toString());
  if (!match) return null;
  const [, today = "", rank, distance, id = ""] = match;
  if (!isDate(today)) return null;
  return { today, rank: Number(rank), distance: Number(distance), id };
}

/** 2026-02-30처럼 달력에 없는 날짜를 걸러 냅니다. */
function isDate(value: string): boolean {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
