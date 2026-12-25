import type { Lang as ApiLang } from "../graphql/generated/graphql";

/** 주소의 맨 앞에 오는 언어입니다. 예: /en/places, /ko/places */
export const LANGS = ["en", "ko"] as const;
export type Lang = (typeof LANGS)[number];

/** 주소의 맨 앞 글자가 지원하는 언어인지 확인합니다. */
export const isLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** 주소의 언어를 GraphQL의 lang 인자로 바꿉니다. */
export const API_LANG: Record<Lang, ApiLang> = { en: "EN", ko: "KO" };
