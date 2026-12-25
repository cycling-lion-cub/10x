import { expect, it } from "vitest";
import { formatPeriod } from "./formatPeriod";

// 문자 사이의 좁은 공백은 실행 환경마다 달라서 보통 공백으로 바꿔 비교합니다.
const format = (...args: Parameters<typeof formatPeriod>) =>
  formatPeriod(...args).replace(/\s/g, " ");

it.each([
  ["en", "2026-12-25", null, "Dec 25, 2026"],
  ["en", "2026-12-25", "2026-12-25", "Dec 25, 2026"],
  ["en", "2026-12-01", "2026-12-31", "Dec 1 – 31, 2026"],
  ["en", "2026-11-20", "2026-12-31", "Nov 20 – Dec 31, 2026"],
  ["en", "2026-12-30", "2027-01-09", "Dec 30, 2026 – Jan 9, 2027"],
  ["ko", "2026-12-25", null, "2026년 12월 25일"],
  ["ko", "2026-12-25", "2026-12-25", "2026년 12월 25일"],
  ["ko", "2026-12-01", "2026-12-31", "2026년 12월 1일 ~ 31일"],
  ["ko", "2026-11-20", "2026-12-31", "2026년 11월 20일 ~ 12월 31일"],
  ["ko", "2026-12-30", "2027-01-09", "2026년 12월 30일 ~ 2027년 1월 9일"],
] as const)("%s: %s부터 %s까지를 %s로 적는다", (lang, start, end, expected) => {
  expect(format(lang, start, end)).toBe(expected);
});
