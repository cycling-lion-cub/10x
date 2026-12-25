import { EndedToggle } from "../../features/events/EndedToggle";
import { EventList } from "../../features/events/EventList";
import * as styles from "../page.css";

export default async function EventsPage({
  searchParams,
}: PageProps<"/events">) {
  const includeEnded = (await searchParams).ended === "true";

  return (
    <main className={styles.main}>
      <h1>Events</h1>
      <EndedToggle checked={includeEnded} />
      <EventList includeEnded={includeEnded} />
    </main>
  );
}
