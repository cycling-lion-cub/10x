"use client";

import Link from "next/link";

import { Card, CardList } from "../../components/Card";
import { LoadError } from "../../components/LoadError";
import { LoadMore } from "../../components/LoadMore";
import type { EventStatus } from "../../graphql/generated/graphql";
import * as styles from "./EventList.css";
import { formatPeriod } from "./formatPeriod";
import { useEvents } from "./useEvents";

// 이름은 임시입니다.
const STATUS_NAMES: Record<EventStatus, string> = {
  ONGOING: "Ongoing",
  UPCOMING: "Upcoming",
  ENDED: "Ended",
};

export function EventList({
  search,
  includeEnded,
}: {
  search: string;
  includeEnded: boolean;
}) {
  const query = useEvents("EN", search, includeEnded);

  if (query.isPending) return <p>Loading events…</p>;

  // 한 번도 받지 못했을 때입니다. "더 보기"에서 실패하면 이미 받은 카드를 남깁니다.
  if (!query.data) return <LoadError query={query} name="events" />;

  const events = query.data.pages.flatMap((page) => page.events.edges);

  if (events.length === 0 && search) {
    return (
      <div role="status">
        <p>No events match “{search}”, including ended events.</p>
        <Link href="/events">Show all events</Link>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div role="status">
        <p>
          {includeEnded ? "No events yet." : "No ongoing or upcoming events."}
        </p>
        {!includeEnded && (
          <Link href="/events?ended=true">Show ended events</Link>
        )}
      </div>
    );
  }

  return (
    <>
      <CardList>
        {events.map(({ node }) => (
          <Card
            key={node.id}
            title={node.title}
            address={node.address}
            thumbnailUrl={node.thumbnailUrl}
          >
            <p className={styles.period}>
              {node.status === "ENDED" ? (
                <span className={styles.endedTag}>{STATUS_NAMES.ENDED}</span>
              ) : (
                `${STATUS_NAMES[node.status]} ·`
              )}{" "}
              {formatPeriod(node.startDate, node.endDate)}
            </p>
          </Card>
        ))}
      </CardList>
      <LoadMore query={query} name="events" />
    </>
  );
}
