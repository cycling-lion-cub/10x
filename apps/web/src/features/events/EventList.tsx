"use client";

import Link from "next/link";

import { Card, CardList } from "../../components/Card";
import { LoadError } from "../../components/LoadError";
import { LoadMore } from "../../components/LoadMore";
import { API_LANG } from "../../lang/lang";
import { MESSAGES } from "../../lang/messages";
import { useLang } from "../../lang/useLang";
import * as styles from "./EventList.css";
import { formatPeriod } from "./formatPeriod";
import { useEvents } from "./useEvents";

export function EventList({
  search,
  includeEnded,
}: {
  search: string;
  includeEnded: boolean;
}) {
  const lang = useLang();
  const messages = MESSAGES[lang];
  const query = useEvents(API_LANG[lang], search, includeEnded);

  if (query.isPending) return <p>{messages.events.loading}</p>;

  // 한 번도 받지 못했을 때입니다. "더 보기"에서 실패하면 이미 받은 카드를 남깁니다.
  if (!query.data) return <LoadError query={query} kind="events" />;

  const events = query.data.pages.flatMap((page) => page.events.edges);

  if (events.length === 0 && search) {
    return (
      <div role="status">
        <p>{messages.events.noResults(search)}</p>
        <Link href={`/${lang}/events`}>{messages.events.showAll}</Link>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div role="status">
        <p>{includeEnded ? messages.events.empty : messages.noCurrentEvents}</p>
        {!includeEnded && (
          <Link href={`/${lang}/events?ended=true`}>
            {messages.showEndedEvents}
          </Link>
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
                <span className={styles.endedTag}>
                  {messages.eventStatus.ENDED}
                </span>
              ) : (
                `${messages.eventStatus[node.status]} ·`
              )}{" "}
              {formatPeriod(lang, node.startDate, node.endDate)}
            </p>
          </Card>
        ))}
      </CardList>
      <LoadMore query={query} kind="events" />
    </>
  );
}
