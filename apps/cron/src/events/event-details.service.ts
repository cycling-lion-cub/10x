import { Injectable, Logger } from "@nestjs/common";
import {
  TourApiService,
  type TourApiOverview,
} from "../tour-api/tour-api.service.js";
import {
  EventDetailsRepository,
  type EventOverview,
} from "./event-details.repository.js";

/** 이만큼 이어서 실패하면 TourAPI 쪽 문제로 보고 멈춥니다. 임시 값입니다. */
const MAX_FAILURES_IN_A_ROW = 3;

@Injectable()
export class EventDetailsService {
  private readonly logger = new Logger(EventDetailsService.name);

  constructor(
    private readonly tourApi: TourApiService,
    private readonly eventDetailsRepository: EventDetailsRepository,
  ) {}

  /** 저장된 행사 가운데 소개글을 받아야 하는 것만 하나씩 받아 저장합니다. */
  async collect() {
    const events = await this.eventDetailsRepository.findPending();
    const result = { pending: events.length, saved: 0, failed: 0 };
    let failuresInARow = 0;

    for (const event of events) {
      let overview: EventOverview;
      try {
        overview = toOverview(await this.tourApi.findOverview(event.tourApiId));
      } catch (error) {
        const { message } = error as Error;
        await this.eventDetailsRepository.saveFailure(event, message);
        this.logger.warn(
          `"${event.title}"(ID: ${event.tourApiId})의 소개글을 받지 못했습니다. ${message}`,
        );
        result.failed++;
        // 하루 한도를 넘겼거나 TourAPI가 멈췄을 때 남은 행사를 모두 부르지 않게 합니다.
        if (++failuresInARow === MAX_FAILURES_IN_A_ROW) {
          throw new Error(
            `행사 소개글을 ${MAX_FAILURES_IN_A_ROW}번 이어서 받지 못해 멈춥니다.`,
            { cause: error },
          );
        }
        continue;
      }
      await this.eventDetailsRepository.save(event, overview);
      result.saved++;
      failuresInARow = 0;
    }

    this.logger.log(
      `행사 소개글 ${result.pending}건을 받을 차례입니다. 저장 ${result.saved}, 실패 ${result.failed}`,
    );
    return result;
  }
}

/** 내용은 바꾸지 않고, 빈 값만 null로 바꿉니다. */
function toOverview(item: TourApiOverview | null): EventOverview {
  return {
    overview: item?.overview || null,
    homepage: item?.homepage || null,
    phone: item?.tel || null,
  };
}
