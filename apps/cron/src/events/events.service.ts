import { Injectable, Logger } from "@nestjs/common";
import { TourApiService } from "../tour-api/tour-api.service.js";
import { EventsRepository } from "./events.repository.js";
import { type CollectedEvent, toEvent } from "./to-event.js";

const KOREA_OFFSET = 9 * 60 * 60 * 1000;

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    private readonly tourApi: TourApiService,
    private readonly eventsRepository: EventsRepository,
  ) {}

  /** 오늘(한국 날짜) 진행 중이거나 앞으로 열릴 행사의 목록을 받아 저장합니다. */
  async collect() {
    const today = new Date(Date.now() + KOREA_OFFSET)
      .toISOString()
      .slice(0, 10)
      .replaceAll("-", "");
    const items = await this.tourApi.findEvents(today);

    const events: CollectedEvent[] = [];
    for (const item of items) {
      try {
        events.push(toEvent(item));
      } catch (error) {
        // 행사 하나의 값이 잘못되어도 나머지는 저장합니다.
        this.logger.warn(
          `행사 ${item.contentid}을(를) 건너뜁니다. ${(error as Error).message}`,
        );
      }
    }

    const result = {
      received: items.length,
      ...(await this.eventsRepository.saveAll(events)),
      skipped: items.length - events.length,
    };
    this.logger.log(
      `행사 ${result.received}건을 받았습니다. 추가 ${result.added}, 갱신 ${result.updated}, 그대로 ${result.unchanged}, 건너뜀 ${result.skipped}`,
    );
    return result;
  }
}
