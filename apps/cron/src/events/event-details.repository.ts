import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

/** 상세의 종류입니다. 종류마다 TourAPI를 따로 부르고, 받았는지도 따로 기록합니다. */
export type DetailType = "overview" | "guide" | "images";

/** 상세에서 받아 행사에 저장하는 칸입니다. */
type EventFields = Partial<
  Record<
    | "overview"
    | "homepage"
    | "phone"
    | "venue"
    | "hours"
    | "fee"
    | "program"
    | "ageLimit"
    | "duration",
    string | null
  >
>;

type EventImage = {
  url: string;
  thumbnailUrl: string | null;
  license: "Type1" | "Type3" | null;
};

/** 한 번에 저장할 상세입니다. 받은 종류에 따라 둘 중 하나만 있습니다. */
export type EventDetails = { fields: EventFields } | { images: EventImage[] };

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

  /** 이 종류의 상세를 아직 받지 않았거나, 받은 뒤에 TourAPI에서 내용이 바뀐 행사를 찾습니다. */
  async findPending(type: DetailType): Promise<PendingEvent[]> {
    const { Event, EventDetailStatus } = this.prisma.db.orm.public;
    const events = await Event.select(
      "id",
      "tourApiId",
      "title",
      "tourApiModifiedAt",
    )
      .orderBy((event) => event.id.asc())
      .all();
    const statuses = await EventDetailStatus.where({ type })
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

  /** 상세와 "받음" 기록을 함께 저장합니다. 중간에 실패하면 둘 다 저장하지 않습니다. */
  async save(event: PendingEvent, type: DetailType, details: EventDetails) {
    const received = {
      collectedAt: new Date(),
      sourceModifiedAt: event.tourApiModifiedAt,
      failureCount: 0,
      lastError: null,
    };
    await this.prisma.db.transaction(async (tx) => {
      const { Event, EventImage, EventDetailStatus } = tx.orm.public;
      if ("fields" in details) {
        await Event.where({ id: event.id }).updateFirst(details.fields);
      } else {
        // 사진이 빠지거나 순서가 바뀔 수 있어, 전에 받은 것을 지우고 새로 넣습니다.
        await EventImage.where({ eventId: event.id }).deleteAll();
        for (const [index, image] of details.images.entries()) {
          await EventImage.create({
            eventId: event.id,
            position: index + 1,
            ...image,
          });
        }
      }
      await EventDetailStatus.upsert({
        create: { eventId: event.id, type, ...received },
        update: received,
      });
    });
  }

  /** 실패를 기록합니다. 전에 받은 상세와 받은 시각은 그대로 둡니다. */
  async saveFailure(event: PendingEvent, type: DetailType, lastError: string) {
    const failed = { failureCount: event.failureCount + 1, lastError };
    await this.prisma.db.orm.public.EventDetailStatus.upsert({
      create: { eventId: event.id, type, ...failed },
      update: failed,
    });
  }
}
