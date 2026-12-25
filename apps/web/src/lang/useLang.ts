"use client";

import { useParams } from "next/navigation";
import type { Lang } from "./lang";

/** 지금 주소의 언어입니다. app/[lang]의 레이아웃이 en과 ko만 받으므로 다른 값은 오지 않습니다. */
export function useLang() {
  return useParams<{ lang: Lang }>().lang;
}
