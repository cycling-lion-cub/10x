// 날짜만 있는 값은 UTC 자정으로 읽힙니다. 보여 줄 때도 UTC로 맞춰야 사용자의 시간대에 따라 하루가 밀리지 않습니다.
const formatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

/** 행사 기간을 영어로 적습니다. 예: Dec 1 – 31, 2026 */
export function formatPeriod(startDate: string, endDate: string | null) {
  // 시작일과 종료일이 같으면 하루만 적습니다.
  return formatter.formatRange(
    new Date(startDate),
    new Date(endDate ?? startDate),
  );
}
