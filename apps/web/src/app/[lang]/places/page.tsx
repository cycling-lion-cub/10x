import { SearchForm } from "../../../components/SearchForm";
import { PlaceList } from "../../../features/places/PlaceList";
import type { Lang } from "../../../lang/lang";
import { MESSAGES } from "../../../lang/messages";
import * as styles from "./page.css";

export default async function PlacesPage({
  params,
  searchParams,
}: PageProps<"/[lang]/places">) {
  const { lang } = await params;
  // 주소에 search가 여러 개 있으면 첫 번째만 씁니다.
  const search = [(await searchParams).search].flat()[0]?.trim() ?? "";

  return (
    <main className={styles.main}>
      <h1>{MESSAGES[lang as Lang].tabs.places}</h1>
      <div className={styles.search}>
        <SearchForm path={`/${lang}/places`} kind="places" search={search} />
      </div>
      <PlaceList search={search} />
    </main>
  );
}
