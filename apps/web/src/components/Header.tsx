import * as styles from "./Header.css";
import { LangToggle } from "./LangToggle";
import { Tabs } from "./Tabs";

/** 모든 화면 위에 보이는 줄입니다. 왼쪽에 탭, 오른쪽 끝에 언어 토글이 있습니다. */
export function Header() {
  return (
    <header className={styles.header}>
      <Tabs />
      <LangToggle />
    </header>
  );
}
