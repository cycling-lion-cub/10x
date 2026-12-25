"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";

import { MESSAGES } from "../../lang/messages";
import { useLang } from "../../lang/useLang";
import * as styles from "./EndedToggle.css";

/** "끝난 행사 보기" 체크박스입니다. 켜면 주소에 ended를 붙입니다. 예: /en/events?ended=true */
export function EndedToggle({ checked }: { checked: boolean }) {
  const lang = useLang();
  const router = useRouter();
  // 주소가 바뀌기를 기다리지 않고, 누르자마자 체크 표시를 바꿉니다.
  const [optimisticChecked, setOptimisticChecked] = useOptimistic(checked);

  function handleChange(nextChecked: boolean) {
    startTransition(() => {
      setOptimisticChecked(nextChecked);
      router.push(`/${lang}/events${nextChecked ? "?ended=true" : ""}`, {
        scroll: false,
      });
    });
  }

  return (
    <label className={styles.label}>
      <input
        type="checkbox"
        checked={optimisticChecked}
        onChange={(event) => handleChange(event.target.checked)}
      />
      {MESSAGES[lang].showEndedEvents}
    </label>
  );
}
