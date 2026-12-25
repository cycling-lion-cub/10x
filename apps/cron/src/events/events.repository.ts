import { Injectable } from "@nestjs/common";
import { findChanges } from "../contents/find-changes.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { CollectedEvent } from "./to-event.js";

@Injectable()
export class EventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 처음 보는 행사는 추가하고, TourAPI 수정일이 바뀐 행사는 갱신합니다.
   * 중간에 실패하면 하나도 저장하지 않습니다.
   */
  saveAll(events: CollectedEvent[]) {
    return this.prisma.db.transaction(async (tx) => {
      const { Event } = tx.orm.public;
      const saved = await Event.where((event) =>
        event.tourApiId.in(events.map(({ tourApiId }) => tourApiId)),
      )
        .select("tourApiId", "tourApiModifiedAt")
        .all();
      const { added, updated } = findChanges(events, saved);

      for (const event of added) await Event.create(event);
      for (const { tourApiId, ...changes } of updated)
        await Event.where({ tourApiId }).updateFirst(changes);
      return { added: added.length, updated: updated.length };
    });
  }
}
