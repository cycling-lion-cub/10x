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
import type { TourApiContent } from "../tour-api/tour-api.service.js";
import { PlacesService } from "./places.service.js";

let app: INestApplicationContext;

beforeAll(async () => {
  app = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app.enableShutdownHooks();
});

afterAll(() => app.close());

const places = () => app.get(PrismaService).db.orm.public.Place;
const savedPlaces = () =>
  places()
    .orderBy((place) => place.tourApiId.asc())
    .all();
const service = () => app.get(PlacesService);

beforeEach(async () => {
  await places()
    .where((place) => place.id.isNotNull())
    .deleteAll();
  vi.spyOn(Logger.prototype, "log").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const item = (changes: Partial<TourApiContent> = {}): TourApiContent => ({
  contentid: "1",
  title: "테스트 궁궐",
  addr1: "서울특별시 종로구 사직로 161",
  addr2: "",
  zipcode: "03045",
  mapx: "126.9769930325",
  mapy: "37.5788222356",
  lDongRegnCd: "11",
  lDongSignguCd: "110",
  lclsSystm1: "HS",
  lclsSystm2: "HS01",
  lclsSystm3: "HS010100",
  firstimage: "https://example.com/large.png",
  firstimage2: "https://example.com/small.png",
  cpyrhtDivCd: "Type1",
  modifiedtime: "20261224013000",
  ...changes,
});

const ok = (items: TourApiContent[], totalCount = items.length) => ({
  response: {
    header: { resultCode: "0000", resultMsg: "OK" },
    body: { items: { item: items }, totalCount },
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

describe("여행지 목록 수집", () => {
  it.each([
    ["attraction", "12"],
    ["culture", "14"],
  ] as const)(
    "%s은 콘텐츠 유형 %s로 받아 종류를 표시한다",
    async (type, id) => {
      const [url] = await collectWith(type, ok([item()]));

      expect(url!.pathname).toMatch(/\/areaBasedList2$/);
      expect(url!.searchParams.get("contentTypeId")).toBe(id);
      expect(await savedPlaces()).toMatchObject([
        {
          tourApiId: "1",
          type,
          title: "테스트 궁궐",
          address: "서울특별시 종로구 사직로 161",
          addressDetail: null,
          latitude: 37.5788222356,
          category3: "HS010100",
          imageLicense: "Type1",
          isPublic: true,
        },
      ]);
    },
  );

  it("수정일이 바뀐 여행지만 같은 ID로 갱신한다", async () => {
    const first = item({ contentid: "1" });
    const second = item({ contentid: "2", title: "바뀌기 전" });
    await collectWith("attraction", ok([first, second]));
    const before = await savedPlaces();

    respond(
      ok([
        first,
        { ...second, title: "바뀐 뒤", modifiedtime: "20261225013000" },
      ]),
    );
    expect(await service().collect("attraction")).toEqual({
      received: 2,
      added: 0,
      updated: 1,
      unchanged: 1,
      skipped: 0,
    });

    const after = await savedPlaces();
    expect(after[0]).toEqual(before[0]);
    expect(after[1]).toMatchObject({ id: before[1]!.id, title: "바뀐 뒤" });
  });

  it("ID가 비어 있으면 건너뛰고 이름을 기록에 남긴다", async () => {
    const warn = vi
      .spyOn(Logger.prototype, "warn")
      .mockImplementation(() => {});
    // 빈 ID가 둘이어도 서로 겹쳐서 수집이 멈추지 않아야 합니다.
    respond(
      ok([
        item({ contentid: "", title: "ID 없는 곳" }),
        item({ contentid: "", title: "ID 없는 다른 곳" }),
        item({ contentid: "1" }),
      ]),
    );

    expect(await service().collect("attraction")).toMatchObject({
      added: 1,
      skipped: 2,
    });
    expect(await savedPlaces()).toMatchObject([{ tourApiId: "1" }]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("ID 없는 곳"));
  });

  it("중간에 실패하면 앞에서 받은 페이지는 남고, 다시 실행하면 이어서 채운다", async () => {
    const first = ok([item({ contentid: "1" })], 2);
    const second = ok([item({ contentid: "2" })], 2);

    respond(first, { resultCode: "22", resultMsg: "한도 초과" });
    await expect(service().collect("attraction")).rejects.toThrow("한도 초과");
    expect(await savedPlaces()).toHaveLength(1);

    respond(first, second);
    expect(await service().collect("attraction")).toMatchObject({
      added: 1,
      unchanged: 1,
    });
    expect(await savedPlaces()).toHaveLength(2);
  });
});

async function collectWith(
  type: Parameters<PlacesService["collect"]>[0],
  ...bodies: unknown[]
) {
  const urls = respond(...bodies);
  await service().collect(type);
  return urls;
}
