import { Injectable } from "@nestjs/common";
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
      const savedTimes = new Map(
        saved.map((event) => [
          event.tourApiId,
          event.tourApiModifiedAt.getTime(),
        ]),
      );

      const result = { added: 0, updated: 0, unchanged: 0 };
      for (const event of events) {
        const savedTime = savedTimes.get(event.tourApiId);
        if (savedTime === undefined) {
          await Event.create(event);
          result.added++;
        } else if (savedTime !== event.tourApiModifiedAt.getTime()) {
          const { tourApiId, ...changes } = event;
          await Event.where({ tourApiId }).updateFirst(changes);
          result.updated++;
        } else {
          result.unchanged++;
        }
      }
      return result;
    });
  }
}
