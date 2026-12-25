import { Injectable, Logger } from "@nestjs/common";
import { collectPages, describeResult } from "../contents/collect-pages.js";
import { TourApiService } from "../tour-api/tour-api.service.js";
import { EventsRepository } from "./events.repository.js";
import { toEvent } from "./to-event.js";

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
    const result = await collectPages({
      pages: this.tourApi.findEvents(today),
      convert: toEvent,
      save: (events) => this.eventsRepository.saveAll(events),
      logger: this.logger,
    });
    this.logger.log(`행사 ${describeResult(result)}`);
    return result;
  }
}
