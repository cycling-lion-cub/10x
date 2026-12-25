import { Injectable } from "@nestjs/common";
import type { Lang } from "../graphql/lang.js";
import { parsePageArgs, toConnection } from "../graphql/page.js";
import { getEventStatus, getKoreaToday } from "./event-status.js";
import { decodeEventCursor, encodeEventCursor } from "./events.cursor.js";
import type { EventConnection, EventDetail } from "./events.model.js";
import { EventsRepository } from "./events.repository.js";

const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

@Injectable()
export class EventsService {
  constructor(private readonly eventsRepository: EventsRepository) {}

  async findOne(id: string, lang: Lang): Promise<EventDetail | null> {
    // 주소에 아무 글자나 적을 수 있습니다. ID 모양이 아니면 DB에 묻지 않습니다.
    if (!UUID.test(id)) return null;
    const event = await this.eventsRepository.findPublicOne(id, lang);
    return (
      event && { ...event, status: getEventStatus(event, getKoreaToday()) }
    );
  }

  async findPage(
    lang: Lang,
    first: number,
    includeEnded: boolean,
    after?: string | null,
    search?: string | null,
  ): Promise<EventConnection> {
    const cursor = parsePageArgs(first, after, decodeEventCursor);
    const today = cursor?.today ?? getKoreaToday();
    const events = await this.eventsRepository.findPublic({
      lang,
      limit: first + 1,
      today,
      includeEnded,
      after: cursor,
      search: search?.trim() || null,
    });
    return toConnection(
      events.map((event) => ({
        ...event,
        status: getEventStatus(event, today),
      })),
      first,
      (event) => encodeEventCursor(event, today),
    );
  }
}
