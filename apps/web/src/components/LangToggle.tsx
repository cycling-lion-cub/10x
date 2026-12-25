"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  startTransition,
  Suspense,
  useLayoutEffect,
  useOptimistic,
  useRef,
} from "react";

import { type Lang, LANGS } from "../lang/lang";
import { MESSAGES } from "../lang/messages";
import { useLang } from "../lang/useLang";
import * as styles from "./LangToggle.css";

const NAMES: Record<Lang, string> = { en: "EN", ko: "한국어" };

// 언어를 마지막으로 누른 때입니다. 언어가 바뀌면 토글이 새로 만들어지므로 컴포넌트 밖에 둡니다.
let pressedAt = -Infinity;

/** 보고 있는 탭을 다른 언어로 바꾸는 토글입니다. 누른 쪽으로 배경이 미끄러집니다. */
export function LangToggle() {
  // 미리 만들어 두는 화면에서는 주소의 ?ended=true를 알 수 없어서, 그동안 없는 것으로 봅니다.
  return (
    <Suspense fallback={<LangLinks ended={false} />}>
      <LangLinksWithEnded />
    </Suspense>
  );
}

function LangLinksWithEnded() {
  return <LangLinks ended={useSearchParams().get("ended") === "true"} />;
}

function LangLinks({ ended }: { ended: boolean }) {
  const lang = useLang();
  const pathname = usePathname();
  const router = useRouter();
  // 주소가 바뀌기를 기다리지 않고, 누르자마자 배경을 옮깁니다.
  const [optimisticLang, setOptimisticLang] = useOptimistic(lang);

  const thumbRef = useRef<HTMLSpanElement>(null);

  // 언어가 바뀌면 app/[lang]의 레이아웃이 통째로 새로 만들어져 움직임이 끊깁니다.
  // 새 토글의 배경을 끊긴 곳부터 이어서 움직입니다.
  useLayoutEffect(() => {
    const elapsed = performance.now() - pressedAt;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (elapsed >= styles.SLIDE.duration || reduceMotion) return;

    const from = styles.POSITION[lang === "en" ? "ko" : "en"];
    const slide = thumbRef.current?.animate(
      { transform: [from, styles.POSITION[lang]] },
      styles.SLIDE,
    );
    if (slide) slide.currentTime = elapsed;
    return () => slide?.cancel();
  }, [lang]);

  // "끝난 행사 보기"는 남기고 검색어는 지웁니다. 검색은 지금 언어의 제목에서만 찾기 때문입니다.
  const hrefFor = (nextLang: Lang) =>
    pathname.replace(`/${lang}`, `/${nextLang}`) + (ended ? "?ended=true" : "");

  return (
    <div
      className={styles.toggle}
      role="group"
      aria-label={MESSAGES[lang].language}
    >
      <span
        ref={thumbRef}
        className={styles.thumb[optimisticLang]}
        aria-hidden
      />
      {LANGS.map((nextLang) => (
        <Link
          key={nextLang}
          className={styles.lang}
          href={hrefFor(nextLang)}
          lang={nextLang}
          hrefLang={nextLang}
          aria-current={nextLang === optimisticLang ? "true" : undefined}
          onNavigate={(event) => {
            event.preventDefault();
            if (nextLang === lang) return;
            pressedAt = performance.now();
            startTransition(() => {
              setOptimisticLang(nextLang);
              router.push(hrefFor(nextLang));
            });
          }}
        >
          {NAMES[nextLang]}
        </Link>
      ))}
    </div>
  );
}
