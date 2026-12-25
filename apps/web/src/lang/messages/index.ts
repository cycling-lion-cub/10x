import type { Lang } from "../lang";
import { en, type Messages } from "./en";
import { ko } from "./ko";

/** 언어별 화면 문구입니다. 예: MESSAGES.ko.search → "검색" */
export const MESSAGES: Record<Lang, Messages> = { en, ko };
