import { EventList } from "../../features/events/EventList";
import * as styles from "../page.css";

export default function EventsPage() {
  return (
    <main className={styles.main}>
      <h1>Events</h1>
      <EventList />
    </main>
  );
}
