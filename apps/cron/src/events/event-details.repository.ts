import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

export type EventOverview = {
  overview: string | null;
  homepage: string | null;
  phone: string | null;
};

export type PendingEvent = {
  id: string;
  tourApiId: string;
  title: string;
  tourApiModifiedAt: Date;
  /** 지금까지 이어서 실패한 횟수 */
  failureCount: number;
};

@Injectable()
export class EventDetailsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** 소개글을 아직 받지 않았거나, 받은 뒤에 TourAPI에서 내용이 바뀐 행사를 찾습니다. */
  async findPending(): Promise<PendingEvent[]> {
    const { Event, EventDetailStatus } = this.prisma.db.orm.public;
    const events = await Event.select(
      "id",
      "tourApiId",
      "title",
      "tourApiModifiedAt",
    )
      .orderBy((event) => event.id.asc())
      .all();
    const statuses = await EventDetailStatus.where({ type: "overview" })
      .select("eventId", "sourceModifiedAt", "failureCount")
      .all();
    const statusOf = new Map(
      statuses.map((status) => [status.eventId, status]),
    );

    return events
      .filter(
        (event) =>
          statusOf.get(event.id)?.sourceModifiedAt?.getTime() !==
          event.tourApiModifiedAt.getTime(),
      )
      .map((event) => ({
        ...event,
        failureCount: statusOf.get(event.id)?.failureCount ?? 0,
      }));
  }

  /** 소개글과 "받음" 기록을 함께 저장합니다. 중간에 실패하면 둘 다 저장하지 않습니다. */
  async save(event: PendingEvent, overview: EventOverview) {
    const received = {
      collectedAt: new Date(),
      sourceModifiedAt: event.tourApiModifiedAt,
      failureCount: 0,
      lastError: null,
    };
    await this.prisma.db.transaction(async (tx) => {
      const { Event, EventDetailStatus } = tx.orm.public;
      await Event.where({ id: event.id }).updateFirst(overview);
      await EventDetailStatus.upsert({
        create: { eventId: event.id, type: "overview", ...received },
        update: received,
      });
    });
  }

  /** 실패를 기록합니다. 전에 받은 소개글과 받은 시각은 그대로 둡니다. */
  async saveFailure(event: PendingEvent, lastError: string) {
    const failed = { failureCount: event.failureCount + 1, lastError };
    await this.prisma.db.orm.public.EventDetailStatus.upsert({
      create: { eventId: event.id, type: "overview", ...failed },
      update: failed,
    });
  }
}
