import type { INestApplicationContext } from "@nestjs/common";
import { Logger } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { AppModule } from "../app.module.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { TourApiEvent } from "../tour-api/tour-api.service.js";
import { EventsService } from "./events.service.js";

let app: INestApplicationContext;

beforeAll(async () => {
  app = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app.enableShutdownHooks();
});

afterAll(() => app.close());

const events = () => app.get(PrismaService).db.orm.public.Event;
const savedEvents = () =>
  events()
    .orderBy((event) => event.tourApiId.asc())
    .all();
const collect = () => app.get(EventsService).collect();

beforeEach(async () => {
  await events()
    .where((event) => event.id.isNotNull())
    .deleteAll();
  vi.spyOn(Logger.prototype, "log").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** 실제 응답과 같은 모양의 행사입니다. */
const item = (changes: Partial<TourApiEvent> = {}): TourApiEvent => ({
  contentid: "1",
  title: "테스트 축제",
  eventstartdate: "20261220",
  eventenddate: "20270105",
  addr1: "부산광역시 수영구 광안해변로 219",
  addr2: "광안리해수욕장 일원",
  zipcode: "48303",
  mapx: "129.1185199367",
  mapy: "35.1537727886",
  lDongRegnCd: "26",
  lDongSignguCd: "500",
  lclsSystm1: "EV",
  lclsSystm2: "EV01",
  lclsSystm3: "EV010600",
  firstimage: "https://example.com/large.png",
  firstimage2: "https://example.com/small.png",
  cpyrhtDivCd: "Type3",
  modifiedtime: "20261224013000",
  ...changes,
});

const ok = (items: TourApiEvent[], totalCount = items.length) => ({
  response: {
    header: { resultCode: "0000", resultMsg: "OK" },
    body: { items: items.length ? { item: items } : "", totalCount },
  },
});

/** TourAPI를 부르면 준비한 응답을 차례로 돌려줍니다. 부른 주소를 돌려줍니다. */
function respond(...bodies: unknown[]) {
  const urls: URL[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    urls.push(new URL(url));
    return Response.json(bodies.shift());
  });
  return urls;
}

describe("행사 목록 수집", () => {
  it("받은 내용을 그대로 저장한다", async () => {
    respond(ok([item()]));

    expect(await collect()).toEqual({
      received: 1,
      added: 1,
      updated: 0,
      unchanged: 0,
      skipped: 0,
    });
    expect(await savedEvents()).toMatchObject([
      {
        tourApiId: "1",
        title: "테스트 축제",
        startDate: "2026-12-20",
        endDate: "2027-01-05",
        overview: null,
        address: "부산광역시 수영구 광안해변로 219",
        addressDetail: "광안리해수욕장 일원",
        zipcode: "48303",
        longitude: 129.1185199367,
        latitude: 35.1537727886,
        regionCode: "26",
        districtCode: "500",
        category1: "EV",
        category2: "EV01",
        category3: "EV010600",
        imageUrl: "https://example.com/large.png",
        thumbnailUrl: "https://example.com/small.png",
        imageLicense: "Type3",
        // 한국 시각 12월 24일 01:30입니다.
        tourApiModifiedAt: new Date("2026-12-23T16:30:00Z"),
        isPublic: true,
      },
    ]);
  });

  it("빈 값은 null로, http 이미지 주소는 https로 저장한다", async () => {
    respond(
      ok([
        item({
          eventenddate: "",
          addr1: "",
          addr2: "",
          zipcode: "",
          mapx: "",
          mapy: "0",
          firstimage: "http://example.com/large.png",
          firstimage2: "",
          cpyrhtDivCd: "",
        }),
      ]),
    );

    await collect();

    expect(await savedEvents()).toMatchObject([
      {
        endDate: null,
        address: null,
        addressDetail: null,
        zipcode: null,
        longitude: null,
        latitude: null,
        imageUrl: "https://example.com/large.png",
        thumbnailUrl: null,
        imageLicense: null,
      },
    ]);
  });

  it("오늘을 한국 날짜로 보낸다", async () => {
    // 한국은 이미 12월 26일입니다.
    vi.useFakeTimers({
      toFake: ["Date"],
      now: new Date("2026-12-25T15:00:00Z"),
    });
    const [url] = await collectWith(ok([]));

    expect(url!.pathname).toMatch(/\/searchFestival2$/);
    expect(url!.searchParams.get("eventStartDate")).toBe("20261226");
  });

  it("한 번에 다 오지 않으면 다음 페이지를 이어 받는다", async () => {
    const urls = await collectWith(
      ok([item({ contentid: "1" }), item({ contentid: "2" })], 3),
      ok([item({ contentid: "3" })], 3),
    );

    expect(urls.map((url) => url.searchParams.get("pageNo"))).toEqual([
      "1",
      "2",
    ]);
    expect((await savedEvents()).map((event) => event.tourApiId)).toEqual([
      "1",
      "2",
      "3",
    ]);
  });

  it("행사가 없으면 아무것도 저장하지 않고 끝난다", async () => {
    respond(ok([]));

    expect(await collect()).toMatchObject({ received: 0, added: 0 });
  });
});

describe("다시 수집할 때", () => {
  it("수정일이 같으면 그대로 두고, 바뀌었으면 같은 행사를 갱신한다", async () => {
    const first = item({ contentid: "1", title: "그대로" });
    const second = item({ contentid: "2", title: "바뀌기 전" });
    await collectWith(ok([first, second]));
    const before = await savedEvents();

    respond(
      ok([
        first,
        { ...second, title: "바뀐 뒤", modifiedtime: "20261225013000" },
      ]),
    );
    expect(await collect()).toMatchObject({
      added: 0,
      updated: 1,
      unchanged: 1,
    });

    const after = await savedEvents();
    expect(after[0]).toEqual(before[0]);
    expect(after[1]).toMatchObject({ id: before[1]!.id, title: "바뀐 뒤" });
  });

  it("목록에서 빠진 행사는 지우지 않는다", async () => {
    await collectWith(ok([item({ contentid: "1" })]));
    await collectWith(ok([item({ contentid: "2" })]));

    expect(await savedEvents()).toHaveLength(2);
  });
});

describe("문제가 생겼을 때", () => {
  it("시작일이 잘못된 행사만 건너뛰고 나머지는 저장한다", async () => {
    const dates = ["", "미정", "20260230"];
    const warn = vi
      .spyOn(Logger.prototype, "warn")
      .mockImplementation(() => {});
    respond(
      ok([
        ...dates.map((eventstartdate, index) =>
          item({ contentid: `잘못${index}`, eventstartdate }),
        ),
        item({ contentid: "정상" }),
      ]),
    );

    expect(await collect()).toMatchObject({ added: 1, skipped: 3 });
    expect((await savedEvents()).map((event) => event.tourApiId)).toEqual([
      "정상",
    ]);
    expect(warn).toHaveBeenCalledTimes(3);
  });

  it.each([
    // 실제로 받아 본 오류 응답의 모양입니다.
    [
      {
        OpenAPI_ServiceResponse: {
          cmmMsgHeader: { errMsg: "SERVICE_KEY_IS_NOT_REGISTERED_ERROR" },
        },
      },
      "SERVICE_KEY_IS_NOT_REGISTERED_ERROR",
    ],
    [
      { resultCode: "11", resultMsg: "NO_MANDATORY_REQUEST_PARAMETERS_ERROR1" },
      "NO_MANDATORY_REQUEST_PARAMETERS_ERROR1",
    ],
  ])(
    "TourAPI가 200으로 오류를 주어도 실패로 처리하고, 인증키는 남기지 않는다",
    async (body, message) => {
      respond(body);

      const error: Error = await collect().then(
        () => expect.unreachable(),
        (reason) => reason,
      );
      expect(error.message).toContain(message);
      expect(error.message).not.toContain("test-key");
      expect(await savedEvents()).toEqual([]);
    },
  );

  it("저장하다가 실패하면 하나도 저장하지 않는다", async () => {
    // 같은 ID가 두 번 오면 두 번째를 DB가 막습니다.
    respond(ok([item(), item()]));

    await expect(collect()).rejects.toThrow();
    expect(await savedEvents()).toEqual([]);
  });
});

async function collectWith(...bodies: unknown[]) {
  const urls = respond(...bodies);
  await collect();
  return urls;
}
