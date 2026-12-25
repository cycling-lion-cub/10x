import type { INestApplicationContext } from "@nestjs/common";
import { Logger } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  it,
  vi,
} from "vitest";
import { AppModule } from "../app.module.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { EventDetailsService } from "./event-details.service.js";

let app: INestApplicationContext;

beforeAll(async () => {
  app = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app.enableShutdownHooks();
});

afterAll(() => app.close());

const db = () => app.get(PrismaService).db.orm.public;
const collect = () => app.get(EventDetailsService).collectOverviews();
const savedEvent = (tourApiId: string) =>
  db().Event.where({ tourApiId }).first();
const statuses = () => db().EventDetailStatus.all();

beforeEach(async () => {
  // 행사를 지우면 수집 상태도 함께 지워집니다.
  await db()
    .Event.where((event) => event.id.isNotNull())
    .deleteAll();
  vi.spyOn(Logger.prototype, "log").mockImplementation(() => {});
  vi.spyOn(Logger.prototype, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const modifiedAt = new Date("2026-12-24T00:00:00Z");
const addEvent = (tourApiId: string) =>
  db().Event.create({
    tourApiId,
    title: `행사 ${tourApiId}`,
    startDate: "2026-12-20",
    tourApiModifiedAt: modifiedAt,
  });

const ok = (...items: object[]) => ({
  response: {
    header: { resultCode: "0000", resultMsg: "OK" },
    body: {
      items: items.length ? { item: items } : "",
      totalCount: items.length,
    },
  },
});
const detail = (overview: string) =>
  ok({ overview, homepage: "www.example.com", tel: "02-000-0000" });
const failure = { resultCode: "99", resultMsg: "TEST_ERROR" };

/** 행사의 TourAPI ID마다 준비한 응답을 돌려줍니다. 부른 주소를 돌려줍니다. */
function respond(bodies: Record<string, unknown>) {
  const urls: URL[] = [];
  vi.stubGlobal("fetch", async (address: string) => {
    const url = new URL(address);
    urls.push(url);
    return Response.json(bodies[url.searchParams.get("contentId")!]);
  });
  return urls;
}

it("소개글, 홈페이지, 문의 전화를 받은 그대로 저장하고 받았다고 기록한다", async () => {
  await addEvent("1");
  const urls = respond({
    1: ok({
      overview: "첫 줄<br>\n둘째 줄",
      homepage: "공식 홈페이지 https://example.com",
      tel: "",
    }),
  });

  expect(await collect()).toEqual({ pending: 1, saved: 1, failed: 0 });

  expect(urls.map((url) => url.pathname.split("/").at(-1))).toEqual([
    "detailCommon2",
  ]);
  const event = await savedEvent("1");
  expect(event).toMatchObject({
    title: "행사 1",
    overview: "첫 줄<br>\n둘째 줄",
    homepage: "공식 홈페이지 https://example.com",
    phone: null,
  });
  expect(await statuses()).toEqual([
    {
      eventId: event!.id,
      type: "overview",
      collectedAt: expect.any(Date),
      sourceModifiedAt: modifiedAt,
      failureCount: 0,
      lastError: null,
    },
  ]);
});

it("이미 받은 행사는 다시 부르지 않고, 수정일이 바뀐 행사만 다시 받는다", async () => {
  await addEvent("1");
  await addEvent("2");
  respond({ 1: detail("하나"), 2: detail("둘") });
  await collect();

  await db()
    .Event.where({ tourApiId: "2" })
    .updateFirst({ tourApiModifiedAt: new Date("2026-12-25T00:00:00Z") });
  const urls = respond({ 2: detail("바뀐 둘") });

  expect(await collect()).toEqual({ pending: 1, saved: 1, failed: 0 });
  expect(urls).toHaveLength(1);
  expect((await savedEvent("1"))!.overview).toBe("하나");
  expect((await savedEvent("2"))!.overview).toBe("바뀐 둘");
  expect(await statuses()).toHaveLength(2);
});

it("TourAPI에 내용이 없으면 받은 것으로 기록하고 다시 부르지 않는다", async () => {
  await addEvent("1");
  respond({ 1: ok() });

  expect(await collect()).toEqual({ pending: 1, saved: 1, failed: 0 });
  expect((await savedEvent("1"))!.overview).toBeNull();
  expect(await collect()).toEqual({ pending: 0, saved: 0, failed: 0 });
});

it("한 행사가 실패해도 나머지는 저장하고, 실패한 행사는 다음에 다시 받는다", async () => {
  await addEvent("1");
  await addEvent("2");
  respond({ 1: failure, 2: detail("둘") });

  expect(await collect()).toEqual({ pending: 2, saved: 1, failed: 1 });
  await collect();

  const { id } = (await savedEvent("1"))!;
  const status = await db().EventDetailStatus.where({ eventId: id }).first();
  expect(status).toMatchObject({
    collectedAt: null,
    sourceModifiedAt: null,
    failureCount: 2,
    lastError: expect.stringContaining("TEST_ERROR"),
  });
  expect(status!.lastError).not.toContain("test-key");

  respond({ 1: detail("하나") });
  expect(await collect()).toEqual({ pending: 1, saved: 1, failed: 0 });
  expect(
    await db().EventDetailStatus.where({ eventId: id }).first(),
  ).toMatchObject({ failureCount: 0, lastError: null });
});

it("다시 받다가 실패하면 전에 받은 소개글을 그대로 둔다", async () => {
  await addEvent("1");
  respond({ 1: detail("하나") });
  await collect();
  await db()
    .Event.where({ tourApiId: "1" })
    .updateFirst({ tourApiModifiedAt: new Date("2026-12-25T00:00:00Z") });

  respond({ 1: failure });
  await collect();

  expect((await savedEvent("1"))!.overview).toBe("하나");
  expect(await statuses()).toMatchObject([
    {
      collectedAt: expect.any(Date),
      sourceModifiedAt: modifiedAt,
      failureCount: 1,
    },
  ]);
});

it("세 번 이어서 실패하면 남은 행사를 부르지 않고 멈춘다", async () => {
  for (const id of ["1", "2", "3", "4"]) await addEvent(id);
  const urls = respond({ 1: failure, 2: failure, 3: failure, 4: failure });

  await expect(collect()).rejects.toThrow("이어서");
  expect(urls).toHaveLength(3);
});

it("이용 안내를 받은 그대로 저장하고, 소개글과 따로 기록한다", async () => {
  await addEvent("1");
  respond({ 1: detail("하나") });
  await collect();

  const urls = respond({
    1: ok({
      eventplace: "청계광장",
      playtime: "14:00 / 17:00",
      usetimefestival: "- 성인 12,000원- 유아 무료",
      program: "1. 공연\n2. 체험",
      agelimit: "전 연령",
      spendtimefestival: "",
    }),
  });
  const collectGuides = () => app.get(EventDetailsService).collectGuides();
  expect(await collectGuides()).toEqual({ pending: 1, saved: 1, failed: 0 });

  expect(urls).toHaveLength(1);
  expect(urls[0]!.pathname).toMatch(/\/detailIntro2$/);
  expect(urls[0]!.searchParams.get("contentTypeId")).toBe("15");
  expect(await savedEvent("1")).toMatchObject({
    overview: "하나",
    venue: "청계광장",
    hours: "14:00 / 17:00",
    fee: "- 성인 12,000원- 유아 무료",
    program: "1. 공연\n2. 체험",
    ageLimit: "전 연령",
    duration: null,
  });
  expect((await statuses()).map(({ type }) => type).sort()).toEqual([
    "guide",
    "overview",
  ]);
  expect(await collectGuides()).toEqual({ pending: 0, saved: 0, failed: 0 });
});

it("이미지 목록을 받은 순서대로 저장하고, 다시 받으면 통째로 바꾼다", async () => {
  await addEvent("1");
  const image = (name: string, changes: object = {}) => ({
    originimgurl: `https://example.com/${name}.jpg`,
    smallimageurl: `https://example.com/${name}-small.jpg`,
    cpyrhtDivCd: "Type3",
    // 실제 응답처럼 번호가 겹칩니다.
    serialnum: "100_1",
    ...changes,
  });
  const collectImages = () => app.get(EventDetailsService).collectImages();
  const savedImages = () =>
    db()
      .EventImage.orderBy((saved) => saved.position.asc())
      .all();

  const urls = respond({
    1: ok(
      image("나", { originimgurl: "http://example.com/나.jpg" }),
      image("주소 없음", { originimgurl: "" }),
      image("가", { smallimageurl: "", cpyrhtDivCd: "" }),
    ),
  });
  expect(await collectImages()).toEqual({ pending: 1, saved: 1, failed: 0 });
  expect(urls[0]!.pathname).toMatch(/\/detailImage2$/);

  const { id: eventId } = (await savedEvent("1"))!;
  expect(await savedImages()).toEqual([
    {
      eventId,
      position: 1,
      url: "https://example.com/나.jpg",
      thumbnailUrl: "https://example.com/나-small.jpg",
      license: "Type3",
    },
    {
      eventId,
      position: 2,
      url: "https://example.com/가.jpg",
      thumbnailUrl: null,
      license: null,
    },
  ]);

  await db()
    .Event.where({ tourApiId: "1" })
    .updateFirst({ tourApiModifiedAt: new Date("2026-12-25T00:00:00Z") });
  respond({ 1: ok(image("다")) });
  await collectImages();

  expect(await savedImages()).toMatchObject([
    { position: 1, url: "https://example.com/다.jpg" },
  ]);
});
