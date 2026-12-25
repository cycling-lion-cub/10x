import type { INestApplication } from "@nestjs/common";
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
import type { EventConnection } from "./events.model.js";

let app: INestApplication;
let nextId = 1;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = module.createNestApplication();
  app.enableShutdownHooks();
  await app.listen(0, "127.0.0.1");
});

afterAll(() => app.close());

const orm = () => app.get(PrismaService).db.orm.public;

/** 지금 시각을 고정합니다. 타이머는 그대로 두어 DB와 요청이 정상으로 동작합니다. */
const setNow = (time: string) =>
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(time) });

beforeEach(async () => {
  await orm()
    .Event.where((event) => event.id.isNotNull())
    .deleteAll();
  setNow("2026-12-25T12:00:00+09:00");
});

afterEach(() => {
  vi.useRealTimers();
});

const saveEvent = (
  title: string,
  startDate: string,
  endDate: string | null = null,
  isPublic = true,
) =>
  orm().Event.create({
    tourApiId: `events-${nextId++}`,
    title,
    startDate,
    endDate,
    isPublic,
    tourApiModifiedAt: new Date("2026-01-01T00:00:00Z"),
  });

const translate = (eventId: string, title: string, address?: string) =>
  orm().EventTranslation.create({
    eventId,
    language: "en",
    title,
    address,
    sourceModifiedAt: new Date("2026-01-01T00:00:00Z"),
  });

async function request(args = "", lang = "lang: KO") {
  const response = await fetch(`${await app.getUrl()}/graphql`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query: `{ events(${lang} ${args}) {
        edges { cursor node {
          id title address thumbnailUrl imageLicense startDate endDate status
        } }
        pageInfo { hasNextPage endCursor }
      } }`,
    }),
  });
  return (await response.json()) as {
    data?: { events: EventConnection };
    errors?: { message: string; extensions: { code: string } }[];
  };
}

async function getPage(args?: string, lang?: string) {
  const { data } = await request(args, lang);
  const page = data!.events;
  return { ...page.pageInfo, titles: page.edges.map(({ node }) => node.title) };
}

/** 마지막 페이지까지 이어 받습니다. */
async function getAll(args: string, betweenPages = () => {}) {
  const titles: string[] = [];
  let page = await getPage(args);
  titles.push(...page.titles);
  while (page.hasNextPage) {
    betweenPages();
    page = await getPage(`${args} after: "${page.endCursor}"`);
    titles.push(...page.titles);
  }
  return titles;
}

/** 상태마다 여러 개씩 저장합니다. 이름의 숫자는 기대하는 순서입니다. */
async function saveMixedEvents() {
  await saveEvent("종료 2", "2026-10-01", "2026-10-05");
  await saveEvent("예정 2", "2027-01-10");
  await saveEvent("진행 2", "2026-12-01", "2026-12-31");
  await saveEvent("종료 1", "2026-12-20", "2026-12-24");
  await saveEvent("진행 1", "2026-12-24", "2026-12-26");
  await saveEvent("예정 1", "2026-12-26", "2026-12-27");
}

describe("events", () => {
  it("날짜와 진행 상태를 함께 응답하고, TourAPI에 없던 값은 null이다", async () => {
    const { id } = await saveEvent("성탄 축제", "2026-12-25");

    const { data } = await request();
    expect(data!.events.edges[0]!.node).toEqual({
      id,
      title: "성탄 축제",
      address: null,
      thumbnailUrl: null,
      imageLicense: null,
      startDate: "2026-12-25",
      endDate: null,
      status: "ONGOING",
    });
  });

  it.each([
    ["내일 시작", "2026-12-26", null, "UPCOMING"],
    ["오늘 시작", "2026-12-25", "2026-12-31", "ONGOING"],
    ["오늘 종료", "2026-12-01", "2026-12-25", "ONGOING"],
    ["어제 종료", "2026-12-01", "2026-12-24", "ENDED"],
    ["종료일 없이 오늘 시작", "2026-12-25", null, "ONGOING"],
    ["종료일 없이 어제 시작", "2026-12-24", null, "ENDED"],
  ])("%s하는 행사의 상태를 판정한다", async (title, start, end, status) => {
    await saveEvent(title, start, end);

    const { data } = await request("includeEnded: true");
    expect(data!.events.edges.map(({ node }) => node.status)).toEqual([status]);
    // DB에서 거르는 조건도 같은 판정이어야 합니다.
    expect((await getPage()).titles).toEqual(status === "ENDED" ? [] : [title]);
  });

  it.each([
    ["2026-12-25T23:59:59+09:00", ["오늘까지"]],
    ["2026-12-26T00:00:00+09:00", []],
  ])("한국 시각 %s에 맞춰 끝난 행사를 뺀다", async (now, titles) => {
    await saveEvent("오늘까지", "2026-12-01", "2026-12-25");
    setNow(now);

    expect((await getPage()).titles).toEqual(titles);
  });

  it("진행 중, 예정 순서로 응답하고 끝난 행사는 뺀다", async () => {
    await saveMixedEvents();

    expect((await getPage()).titles).toEqual([
      "진행 1",
      "진행 2",
      "예정 1",
      "예정 2",
    ]);
  });

  it("includeEnded가 true이면 끝난 행사를 맨 뒤에 응답한다", async () => {
    await saveMixedEvents();

    expect((await getPage("includeEnded: true")).titles).toEqual([
      "진행 1",
      "진행 2",
      "예정 1",
      "예정 2",
      "종료 1",
      "종료 2",
    ]);
  });

  it("날짜가 모두 같아도 겹치거나 빠지지 않고 끝까지 이어 받는다", async () => {
    for (const title of ["1", "2", "3", "4", "5"])
      await saveEvent(title, "2026-12-25");

    expect(await getAll("first: 2")).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("상태가 섞여 있어도 겹치거나 빠지지 않고 끝까지 이어 받는다", async () => {
    await saveMixedEvents();

    expect(await getAll("first: 1 includeEnded: true")).toEqual([
      "진행 1",
      "진행 2",
      "예정 1",
      "예정 2",
      "종료 1",
      "종료 2",
    ]);
  });

  it("이어 받는 동안 한국 날짜가 바뀌어도 겹치거나 빠지지 않는다", async () => {
    await saveEvent("오늘 끝", "2026-12-20", "2026-12-25");
    await saveMixedEvents();
    const before = await getAll("first: 20");

    const titles = await getAll("first: 1", () =>
      setNow("2026-12-26T00:00:01+09:00"),
    );

    expect(titles).toEqual(before);
  });

  it("비공개 행사는 응답하지 않는다", async () => {
    await saveEvent("비공개", "2026-12-25", null, false);

    expect((await getPage("includeEnded: true")).titles).toEqual([]);
  });

  it("검색해도 includeEnded를 보내야 끝난 행사를 응답한다", async () => {
    await saveEvent("서울 빛초롱 축제", "2026-12-12", "2026-12-20");
    await saveEvent("부산 불꽃 축제", "2026-12-25");

    expect((await getPage('search: "빛초롱축제"')).titles).toEqual([]);
    expect(
      (await getPage('search: "빛초롱축제" includeEnded: true')).titles,
    ).toEqual(["서울 빛초롱 축제"]);
  });

  it.each(["", "   "])(
    "검색어가 비어 있으면(%j) 전체를 응답한다",
    async (search) => {
      await saveEvent("성탄 축제", "2026-12-25");

      expect((await getPage(`search: "${search}"`)).titles).toEqual([
        "성탄 축제",
      ]);
    },
  );

  it.each(["", "lang: EN"])(
    "lang이 %j이면 번역이 있는 행사만 영어로 응답하고 영어 제목에서 검색한다",
    async (lang) => {
      const { id } = await saveEvent("서울빛초롱축제", "2026-12-25");
      await translate(id, "Seoul Lantern Festival", "Jongno-gu, Seoul");
      await saveEvent("번역 전인 행사", "2026-12-25");

      const { data } = await request("first: 10", lang);
      expect(data!.events.edges.map(({ node }) => node)).toMatchObject([
        { title: "Seoul Lantern Festival", address: "Jongno-gu, Seoul" },
      ]);
      expect((await getPage('search: "SEOUL lan"', lang)).titles).toEqual([
        "Seoul Lantern Festival",
      ]);
      expect((await getPage('search: "서울"', lang)).titles).toEqual([]);
    },
  );

  it.each([
    "first: 0",
    "first: 51",
    'after: "abc"',
    `after: "${Buffer.from("2026-02-30|0|0|01a29d52-893a-703e-b1d6-9c227858b9a6").toString("base64url")}"`,
  ])("잘못된 인자 %s는 요청 오류로 응답한다", async (args) => {
    const { errors } = await request(args);
    expect(errors?.[0]?.extensions.code).toBe("BAD_REQUEST");
  });
});
