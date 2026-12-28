import { Injectable } from "@nestjs/common";

const BASE_URL = "https://apis.data.go.kr/B551011/KorService2";
const PAGE_SIZE = 1000;
const TIMEOUT = 30_000;
const DEFAULT_CALL_LIMIT = 950;

/** 목록 응답에서 저장하는 칸입니다. 값이 없으면 ""로 옵니다. */
export type TourApiContent = {
  contentid: string;
  title: string;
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

export type TourApiEvent = TourApiContent & {
  /** 20261225 형식 */
  eventstartdate: string;
  eventenddate: string;
};

/** 콘텐츠 하나의 소개글 응답에서 저장하는 칸입니다. */
export type TourApiOverview = {
  overview: string;
  homepage: string;
  tel: string;
};

/** 행사 하나의 이용 안내 응답에서 저장하는 칸입니다. */
export type TourApiEventGuide = {
  eventplace: string;
  playtime: string;
  /** 이름과 달리 요금입니다. */
  usetimefestival: string;
  program: string;
  agelimit: string;
  spendtimefestival: string;
};

/** 콘텐츠 하나의 이미지 목록 응답에서 저장하는 칸입니다. */
export type TourApiImage = {
  originimgurl: string;
  smallimageurl: string;
  cpyrhtDivCd: string;
};

/** TourAPI의 콘텐츠 유형 번호입니다. */
export const CONTENT_TYPE = {
  attraction: "12",
  culture: "14",
  event: "15",
} as const;
export type PlaceType = "attraction" | "culture";

type TourApiBody<Item> = {
  totalCount: number;
  /** 결과가 없으면 ""로 옵니다. */
  items: "" | { item: Item[] };
};

/** 정해 둔 호출 수를 다 써서 멈춥니다. 실패가 아니며, 다음 실행에서 이어 받습니다. */
export class TourApiCallLimitError extends Error {
  constructor(limit: number) {
    super(`TourAPI를 정해 둔 ${limit}번까지 불러 멈춥니다.`);
  }
}

@Injectable()
export class TourApiService {
  private readonly serviceKey: string;
  private readonly callLimit = readCallLimit();
  private calls = 0;

  constructor() {
    const serviceKey = process.env.TOURAPI_SERVICE_KEY;
    if (!serviceKey) {
      throw new Error(
        "TOURAPI_SERVICE_KEY가 없습니다. .env.example을 참고해 .env에 추가하세요.",
      );
    }
    this.serviceKey = serviceKey;
  }

  /** 프로그램을 켠 뒤 TourAPI를 부른 횟수입니다. 실패한 호출도 셉니다. */
  get callCount() {
    return this.calls;
  }

  /** 기준일에 진행 중이거나 그 뒤에 열리는 행사를 한 페이지씩 받습니다. date는 20261225 형식입니다. */
  findEvents(date: string): AsyncGenerator<TourApiEvent[]> {
    return this.fetchPages<TourApiEvent>("searchFestival2", {
      eventStartDate: date,
    });
  }

  /** 전국의 관광지나 문화시설을 한 페이지씩 받습니다. */
  findPlaces(type: PlaceType): AsyncGenerator<TourApiContent[]> {
    return this.fetchPages<TourApiContent>("areaBasedList2", {
      contentTypeId: CONTENT_TYPE[type],
    });
  }

  /** 콘텐츠 하나의 소개글을 받습니다. TourAPI에 내용이 없으면 null입니다. */
  async findOverview(tourApiId: string): Promise<TourApiOverview | null> {
    const body = await this.request<TourApiOverview>("detailCommon2", {
      contentId: tourApiId,
    });
    return toItems(body)[0] ?? null;
  }

  /** 행사 하나의 장소, 시간, 요금 같은 이용 안내를 받습니다. TourAPI에 내용이 없으면 null입니다. */
  async findEventGuide(tourApiId: string): Promise<TourApiEventGuide | null> {
    const body = await this.request<TourApiEventGuide>("detailIntro2", {
      contentId: tourApiId,
      contentTypeId: CONTENT_TYPE.event,
    });
    return toItems(body)[0] ?? null;
  }

  /** 콘텐츠 하나의 이미지 목록을 받습니다. 대표 이미지는 들어 있지 않을 때가 많습니다. */
  async findImages(tourApiId: string): Promise<TourApiImage[]> {
    const body = await this.request<TourApiImage>("detailImage2", {
      contentId: tourApiId,
      imageYN: "Y",
      numOfRows: String(PAGE_SIZE),
    });
    return toItems(body);
  }

  /**
   * 마지막 페이지까지 이어 받으면서, 한 페이지를 받을 때마다 넘겨줍니다.
   * 양이 많아도 받은 만큼씩 저장할 수 있게 하기 위해서입니다.
   */
  private async *fetchPages<Item>(
    operation: string,
    params: Record<string, string>,
  ): AsyncGenerator<Item[]> {
    let received = 0;
    for (let pageNo = 1; ; pageNo++) {
      const body = await this.request<Item>(operation, {
        ...params,
        // 순서를 제목순으로 고정해, 페이지 사이에 항목이 겹치거나 빠지지 않게 합니다.
        arrange: "A",
        numOfRows: String(PAGE_SIZE),
        pageNo: String(pageNo),
      });
      const page = toItems(body);
      if (page.length === 0) return;
      yield page;
      received += page.length;
      if (received >= body.totalCount) return;
    }
  }

  private async request<Item>(
    operation: string,
    params: Record<string, string>,
  ): Promise<TourApiBody<Item>> {
    if (this.calls >= this.callLimit) {
      throw new TourApiCallLimitError(this.callLimit);
    }
    this.calls++;

    const query = new URLSearchParams({
      serviceKey: this.serviceKey,
      MobileOS: "ETC",
      MobileApp: "app",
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

function readCallLimit() {
  const value = process.env.TOURAPI_CALL_LIMIT;
  if (!value) return DEFAULT_CALL_LIMIT;
  const limit = Number(value);
  // 잘못 적은 값 때문에 제한 없이 부르지 않게 합니다.
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("TOURAPI_CALL_LIMIT에는 1 이상의 정수를 적어야 합니다.");
  }
  return limit;
}

function toItems<Item>({ items }: TourApiBody<Item>): Item[] {
  return items === "" ? [] : items.item;
}

function parseJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
