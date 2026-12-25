import type { Lang } from "../../lang/lang";

// 날짜만 있는 값은 UTC 자정으로 읽힙니다. 보여 줄 때도 UTC로 맞춰야 사용자의 시간대에 따라 하루가 밀리지 않습니다.
const FORMATTERS: Record<Lang, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }),
  ko: new Intl.DateTimeFormat("ko-KR", { dateStyle: "long", timeZone: "UTC" }),
};

/** 행사 기간을 적습니다. 예: Dec 1 – 31, 2026 / 2026년 12월 1일 ~ 31일 */
export function formatPeriod(
  lang: Lang,
  startDate: string,
  endDate: string | null,
) {
  // 시작일과 종료일이 같으면 하루만 적습니다.
  const period = FORMATTERS[lang].formatRange(
    new Date(startDate),
    new Date(endDate ?? startDate),
  );
  // 한국어 기본 형식은 물결표를 붙여 적어서("1일~31일") 앞뒤에 공백을 넣습니다.
  return lang === "ko" ? period.replace(/\s*~\s*/, " ~ ") : period;
}
