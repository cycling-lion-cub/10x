"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useOptimistic } from "react";

import * as styles from "./EndedToggle.css";

/** "끝난 행사 보기" 체크박스입니다. 켜면 주소에 ended를 붙입니다. 예: /events?ended=true */
export function EndedToggle({ checked }: { checked: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // 주소가 바뀌기를 기다리지 않고, 누르자마자 체크 표시를 바꿉니다.
  const [optimisticChecked, setOptimisticChecked] = useOptimistic(checked);

  function handleChange(nextChecked: boolean) {
    // 주소에 있던 다른 값(search)은 그대로 둡니다.
    const params = new URLSearchParams(searchParams);
    if (nextChecked) params.set("ended", "true");
    else params.delete("ended");

    startTransition(() => {
      setOptimisticChecked(nextChecked);
      router.push(params.size > 0 ? `/events?${params}` : "/events", {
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
      Show ended events
    </label>
  );
}
