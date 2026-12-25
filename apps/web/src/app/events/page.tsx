import { SearchForm } from "../../components/SearchForm";
import { EndedToggle } from "../../features/events/EndedToggle";
import { EventList } from "../../features/events/EventList";
import { main } from "../page.css";
import * as styles from "./page.css";

export default async function EventsPage({
  searchParams,
}: PageProps<"/events">) {
  const params = await searchParams;
  // 주소에 search가 여러 개 있으면 첫 번째만 씁니다.
  const search = [params.search].flat()[0]?.trim() ?? "";
  const ended = params.ended === "true";

  return (
    <main className={main}>
      <h1>Events</h1>
      <div className={styles.controls}>
        <SearchForm path="/events" name="events" search={search} />
        {/* 검색은 항상 끝난 행사까지 찾으므로, 눌러도 달라지지 않는 체크박스를 숨깁니다. */}
        {!search && <EndedToggle checked={ended} />}
      </div>
      <EventList search={search} includeEnded={ended || search !== ""} />
    </main>
  );
}
