import { Injectable, Logger } from "@nestjs/common";
import { toHttps, toImageLicense } from "../contents/to-content.js";
import {
  TourApiCallLimitError,
  TourApiService,
} from "../tour-api/tour-api.service.js";
import {
  EventDetailsRepository,
  type DetailType,
  type EventDetails,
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

  /** 소개글, 홈페이지, 문의 전화를 받아 저장합니다. */
  collectOverviews() {
    return this.collect("overview", "소개글", async (tourApiId) => {
      const item = await this.tourApi.findOverview(tourApiId);
      return {
        fields: {
          overview: item?.overview || null,
          homepage: item?.homepage || null,
          phone: item?.tel || null,
        },
      };
    });
  }

  /** 장소, 시간, 요금 같은 이용 안내를 받아 저장합니다. */
  collectGuides() {
    return this.collect("guide", "이용 안내", async (tourApiId) => {
      const item = await this.tourApi.findEventGuide(tourApiId);
      return {
        fields: {
          venue: item?.eventplace || null,
          hours: item?.playtime || null,
          fee: item?.usetimefestival || null,
          program: item?.program || null,
          ageLimit: item?.agelimit || null,
          duration: item?.spendtimefestival || null,
        },
      };
    });
  }

  /** 이미지 목록을 받아 저장합니다. */
  collectImages() {
    return this.collect("images", "이미지 목록", async (tourApiId) => {
      const items = await this.tourApi.findImages(tourApiId);
      return {
        images: items.flatMap((item) => {
          const url = toHttps(item.originimgurl);
          // 주소가 없으면 보여 줄 수 없으므로 뺍니다.
          if (!url) return [];
          return {
            url,
            thumbnailUrl: toHttps(item.smallimageurl),
            license: toImageLicense(item.cpyrhtDivCd),
          };
        }),
      };
    });
  }

  /** 저장된 행사 가운데 이 종류의 상세를 받아야 하는 것만 하나씩 받아 저장합니다. */
  private async collect(
    type: DetailType,
    name: string,
    fetchDetails: (tourApiId: string) => Promise<EventDetails>,
  ) {
    const events = await this.eventDetailsRepository.findPending(type);
    const result = { pending: events.length, saved: 0, failed: 0 };
    let failuresInARow = 0;

    for (const event of events) {
      let details: EventDetails;
      try {
        details = await fetchDetails(event.tourApiId);
      } catch (error) {
        if (error instanceof TourApiCallLimitError) {
          // 부르지 않았으므로 실패로 기록하지 않습니다.
          this.logger.log(
            `행사 ${name} ${result.pending}건 가운데 ${result.saved}건을 저장하고 멈춥니다. 실패 ${result.failed}`,
          );
          throw error;
        }
        const { message } = error as Error;
        await this.eventDetailsRepository.saveFailure(event, type, message);
        this.logger.warn(
          `"${event.title}"(ID: ${event.tourApiId})의 ${name}을(를) 받지 못했습니다. ${message}`,
        );
        result.failed++;
        // 하루 한도를 넘겼거나 TourAPI가 멈췄을 때 남은 행사를 모두 부르지 않게 합니다.
        if (++failuresInARow === MAX_FAILURES_IN_A_ROW) {
          throw new Error(
            `행사 ${name}을(를) ${MAX_FAILURES_IN_A_ROW}번 이어서 받지 못해 멈춥니다.`,
            { cause: error },
          );
        }
        continue;
      }
      await this.eventDetailsRepository.save(event, type, details);
      result.saved++;
      failuresInARow = 0;
    }

    this.logger.log(
      `행사 ${name} ${result.pending}건을 받을 차례입니다. 저장 ${result.saved}, 실패 ${result.failed}`,
    );
    return result;
  }
}
