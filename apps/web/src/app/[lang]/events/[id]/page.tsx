import { EventDetail } from "../../../../features/events/EventDetail";
import { main } from "../../page.css";

export default async function EventPage({
  params,
}: PageProps<"/[lang]/events/[id]">) {
  return (
    <main className={main}>
      <EventDetail id={(await params).id} />
    </main>
  );
}
