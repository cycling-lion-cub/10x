import type { Lang } from "../../../lang/lang";
import { MESSAGES } from "../../../lang/messages";
import * as styles from "../page.css";

export default async function CompanionsPage({
  params,
}: PageProps<"/[lang]/companions">) {
  const { lang } = await params;
  const messages = MESSAGES[lang as Lang];

  return (
    <main className={styles.main}>
      <h1>{messages.tabs.companions}</h1>
      <p>{messages.comingSoon}</p>
    </main>
  );
}
