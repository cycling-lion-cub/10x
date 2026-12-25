import type { EventStatus } from "../../graphql/generated/graphql";
import { MESSAGES } from "../../lang/messages";
import { useLang } from "../../lang/useLang";
import * as styles from "./EventPeriod.css";
import { formatPeriod } from "./formatPeriod";

/** 진행 상태와 기간을 한 줄로 보여 줍니다. 목록의 카드와 상세 화면이 함께 씁니다. */
export function EventPeriod({
  status,
  startDate,
  endDate,
}: {
  status: EventStatus;
  startDate: string;
  endDate: string | null;
}) {
  const lang = useLang();
  const statusName = MESSAGES[lang].eventStatus[status];

  return (
    <p className={styles.period}>
      {status === "ENDED" ? (
        <span className={styles.endedTag}>{statusName}</span>
      ) : (
        `${statusName} ·`
      )}{" "}
      {formatPeriod(lang, startDate, endDate)}
    </p>
  );
}
