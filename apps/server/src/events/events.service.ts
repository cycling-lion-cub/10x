import { Injectable } from "@nestjs/common";
import type { Lang } from "../graphql/lang.js";
import { parsePageArgs, toConnection } from "../graphql/page.js";
import { getEventStatus, getKoreaToday } from "./event-status.js";
import { decodeEventCursor, encodeEventCursor } from "./events.cursor.js";
import type { EventConnection } from "./events.model.js";
import { EventsRepository } from "./events.repository.js";

@Injectable()
export class EventsService {
  constructor(private readonly eventsRepository: EventsRepository) {}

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
