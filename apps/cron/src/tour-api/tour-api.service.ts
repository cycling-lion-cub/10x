import { Injectable } from "@nestjs/common";

const BASE_URL = "https://apis.data.go.kr/B551011/KorService2";
const PAGE_SIZE = 1000;
const TIMEOUT = 30_000;

/** searchFestival2 응답에서 저장하는 칸입니다. 값이 없으면 ""로 옵니다. */
export type TourApiEvent = {
  contentid: string;
  title: string;
  /** 20261225 형식 */
  eventstartdate: string;
  eventenddate: string;
  addr1: string;
  addr2: string;
  zipcode: string;
  /** 경도 */
  mapx: string;
  /** 위도 */
  mapy: string;
  lDongRegnCd: string;
  lDongSignguCd: string;
  lclsSystm1: string;
  lclsSystm2: string;
  lclsSystm3: string;
  firstimage: string;
  firstimage2: string;
  cpyrhtDivCd: string;
  /** 20261225013000 형식 */
  modifiedtime: string;
};

type TourApiBody<Item> = {
  totalCount: number;
  /** 결과가 없으면 ""로 옵니다. */
  items: "" | { item: Item[] };
};

@Injectable()
export class TourApiService {
  private readonly serviceKey: string;

  constructor() {
    const serviceKey = process.env.TOURAPI_SERVICE_KEY;
    if (!serviceKey) {
      throw new Error(
        "TOURAPI_SERVICE_KEY가 없습니다. .env.example을 참고해 .env에 추가하세요.",
      );
    }
    this.serviceKey = serviceKey;
  }

  /** 기준일에 진행 중이거나 그 뒤에 열리는 행사를 모두 받습니다. date는 20261225 형식입니다. */
  findEvents(date: string): Promise<TourApiEvent[]> {
    return this.fetchAll<TourApiEvent>("searchFestival2", {
      eventStartDate: date,
    });
  }

  /** 마지막 페이지까지 이어 받습니다. */
  private async fetchAll<Item>(
    operation: string,
    params: Record<string, string>,
  ): Promise<Item[]> {
    const items: Item[] = [];
    for (let pageNo = 1; ; pageNo++) {
      const body = await this.fetchPage<Item>(operation, {
        ...params,
        // 순서를 제목순으로 고정해, 페이지 사이에 항목이 겹치거나 빠지지 않게 합니다.
        arrange: "A",
        numOfRows: String(PAGE_SIZE),
        pageNo: String(pageNo),
      });
      const page = body.items === "" ? [] : body.items.item;
      items.push(...page);
      if (page.length === 0 || items.length >= body.totalCount) return items;
    }
  }

  private async fetchPage<Item>(
    operation: string,
    params: Record<string, string>,
  ): Promise<TourApiBody<Item>> {
    const query = new URLSearchParams({
      serviceKey: this.serviceKey,
      MobileOS: "ETC",
      MobileApp: "10x",
      _type: "json",
      ...params,
    });
    const response = await fetch(`${BASE_URL}/${operation}?${query}`, {
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const text = await response.text();

    // 실패해도 200으로 응답할 때가 있어, 정상일 때의 모양과 코드인지 확인합니다.
    const result = parseJson(text)?.response;
    if (!response.ok || result?.header?.resultCode !== "0000") {
      // 주소에는 인증키가 들어 있으므로 오류에 적지 않습니다.
      throw new Error(
        `TourAPI ${operation} 요청 실패 (${response.status}): ${text.slice(0, 300)}`,
      );
    }
    return result.body;
  }
}

function parseJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
