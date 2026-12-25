import type { Lang } from "../../lang/lang";
import { MESSAGES } from "../../lang/messages";
import * as styles from "./page.css";

export default async function RecommendationPage({
  params,
}: PageProps<"/[lang]">) {
  const { lang } = await params;

  return (
    <main className={styles.main}>
      <h1>{MESSAGES[lang as Lang].tabs.recommended}</h1>
    </main>
  );
}
