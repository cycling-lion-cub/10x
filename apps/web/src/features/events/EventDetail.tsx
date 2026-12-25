"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { LoadError } from "../../components/LoadError";
import { API_LANG } from "../../lang/lang";
import { MESSAGES } from "../../lang/messages";
import { useLang } from "../../lang/useLang";
import * as styles from "./EventDetail.css";
import { EventPeriod } from "./EventPeriod";
import { EventPhotos } from "./EventPhotos";
import { getPhotos } from "./getPhotos";
import { googleMapUrl, naverMapUrl } from "./mapLinks";
import { splitLines } from "./splitLines";
import { splitLinks } from "./splitLinks";
import { useEvent } from "./useEvent";

export function EventDetail({ id }: { id: string }) {
  const lang = useLang();
  const messages = MESSAGES[lang];
  const query = useEvent(id, API_LANG[lang]);

  if (query.isPending) return <p>{messages.events.loading}</p>;
  if (!query.data) return <LoadError query={query} kind="events" />;

  const { event } = query.data;
  if (!event) {
    return (
      <div role="status">
        <p>{messages.eventDetail.notFound}</p>
        <Link href={`/${lang}/events`}>{messages.events.showAll}</Link>
      </div>
    );
  }

  const names = messages.eventDetail;
  const info: [name: string, value: ReactNode][] = [
    [names.venue, event.venue],
    [names.hours, event.hours && splitLines(event.hours)],
    [names.fee, event.fee && splitLines(event.fee)],
    [names.ageLimit, event.ageLimit],
    [names.duration, event.duration],
    [names.phone, event.phone],
    [names.homepage, event.homepage && <TextWithLinks text={event.homepage} />],
  ];
  // 값이 없는 항목은 이름까지 숨깁니다.
  const shownInfo = info.filter(([, value]) => value);
  const address = [event.address, event.addressDetail]
    .filter(Boolean)
    .join(" ");
  const googleMap = googleMapUrl(
    event.address,
    event.latitude,
    event.longitude,
  );
  const naverMap = naverMapUrl(event.address);

  return (
    <article>
      <EventPhotos
        photos={getPhotos(event.imageUrl, event.images)}
        title={event.title}
      />
      <EventPeriod
        status={event.status}
        startDate={event.startDate}
        endDate={event.endDate}
      />
      <h1 className={styles.title}>{event.title}</h1>

      {shownInfo.length > 0 && (
        <section>
          <h2>{names.info}</h2>
          <dl className={styles.info}>
            {shownInfo.map(([name, value]) => (
              <InfoRow key={name} name={name} value={value} />
            ))}
          </dl>
        </section>
      )}
      {event.overview && (
        <section>
          <h2>{names.overview}</h2>
          <p className={styles.text}>{event.overview}</p>
        </section>
      )}
      {event.program && (
        <section>
          <h2>{names.program}</h2>
          <p className={styles.text}>{event.program}</p>
        </section>
      )}
      {(address || googleMap) && (
        <section>
          <h2>{names.location}</h2>
          {address && <p className={styles.text}>{address}</p>}
          <div className={styles.mapLinks}>
            {googleMap && (
              <a href={googleMap} target="_blank">
                {names.googleMap}
              </a>
            )}
            {naverMap && (
              <a href={naverMap} target="_blank">
                {names.naverMap}
              </a>
            )}
          </div>
        </section>
      )}
    </article>
  );
}

function InfoRow({ name, value }: { name: string; value: ReactNode }) {
  return (
    <>
      <dt className={styles.infoName}>{name}</dt>
      <dd className={styles.text}>{value}</dd>
    </>
  );
}

/** 글 안의 주소만 새 창으로 열리는 링크로 바꿉니다. */
function TextWithLinks({ text }: { text: string }) {
  return splitLinks(text).map((part, index) =>
    part.href ? (
      <a key={index} href={part.href} target="_blank">
        {part.text}
      </a>
    ) : (
      part.text
    ),
  );
}
