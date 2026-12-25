import { expect, it } from "vitest";
import { formatPeriod } from "./formatPeriod";

// 문자 사이의 좁은 공백은 실행 환경마다 달라서 보통 공백으로 바꿔 비교합니다.
const format = (start: string, end: string | null) =>
  formatPeriod(start, end).replace(/\s/g, " ");

it.each([
  ["2026-12-25", null, "Dec 25, 2026"],
  ["2026-12-25", "2026-12-25", "Dec 25, 2026"],
  ["2026-12-01", "2026-12-31", "Dec 1 – 31, 2026"],
  ["2026-11-20", "2026-12-31", "Nov 20 – Dec 31, 2026"],
  ["2026-12-30", "2027-01-09", "Dec 30, 2026 – Jan 9, 2027"],
])("%s부터 %s까지를 %s로 적는다", (start, end, expected) => {
  expect(format(start, end)).toBe(expected);
});
