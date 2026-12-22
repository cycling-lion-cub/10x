import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AppModule } from "../app.module.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { PlaceConnection } from "./places.model.js";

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

beforeEach(async () => {
  await places()
    .where((place) => place.id.isNotNull())
    .deleteAll();
});

const places = () => app.get(PrismaService).db.orm.public.Place;

function savePlace(
  title: string,
  options: { createdAt?: Date; isPublic?: boolean } = {},
) {
  return places().create({
    tourApiId: String(nextId++),
    type: "attraction",
    title,
    tourApiModifiedAt: new Date("2026-01-01T00:00:00Z"),
    ...options,
  });
}

const translate = (placeId: string, title: string, address?: string) =>
  app.get(PrismaService).db.orm.public.PlaceTranslation.create({
    placeId,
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
      query: `{ places(${lang} ${args}) {
        edges { cursor node { id title address thumbnailUrl imageLicense } }
        pageInfo { hasNextPage endCursor }
      } }`,
    }),
  });
  return (await response.json()) as {
    data?: { places: PlaceConnection };
    errors?: { message: string; extensions: { code: string } }[];
  };
}

async function getPage(args?: string, lang?: string) {
  const { data } = await request(args, lang);
  const page = data!.places;
  return { ...page.pageInfo, titles: page.edges.map(({ node }) => node.title) };
}

describe("places", () => {
  it("여행지가 없으면 빈 목록을 응답한다", async () => {
    expect(await getPage()).toEqual({
      titles: [],
      hasNextPage: false,
      endCursor: null,
    });
  });

  it("비공개 여행지는 응답하지 않는다", async () => {
    await savePlace("공개");
    await savePlace("비공개", { isPublic: false });

    expect((await getPage()).titles).toEqual(["공개"]);
  });

  it("TourAPI에 없던 값은 null로 응답한다", async () => {
    const { id } = await savePlace("경복궁");

    const { data } = await request();
    expect(data!.places.edges[0]!.node).toEqual({
      id,
      title: "경복궁",
      address: null,
      thumbnailUrl: null,
      imageLicense: null,
    });
  });

  it("저장 시각이 같아도 겹치거나 빠지지 않고 끝까지 이어 받는다", async () => {
    const createdAt = new Date("2026-01-01T00:00:00Z");
    for (const title of ["1", "2", "3", "4", "5"])
      await savePlace(title, { createdAt });

    const titles: string[] = [];
    let after: string | null = null;
    let hasNextPage = true;
    while (hasNextPage) {
      const page = await getPage(
        after ? `first: 2, after: "${after}"` : "first: 2",
      );
      titles.push(...page.titles);
      after = page.endCursor;
      hasNextPage = page.hasNextPage;
    }

    expect(titles).toEqual(["5", "4", "3", "2", "1"]);
  });

  it("이어 받는 사이 새 여행지가 저장되어도 겹치지 않는다", async () => {
    await savePlace("오래된 곳", {
      createdAt: new Date("2026-01-01T00:00:00Z"),
    });
    await savePlace("최근 곳", { createdAt: new Date("2026-01-02T00:00:00Z") });
    const firstPage = await getPage("first: 1");
    await savePlace("방금 저장된 곳");

    const secondPage = await getPage(
      `first: 1, after: "${firstPage.endCursor}"`,
    );

    expect(firstPage.titles).toEqual(["최근 곳"]);
    expect(secondPage.titles).toEqual(["오래된 곳"]);
  });

  it.each(["gyeongbok gung", "Gyeongbokgung", "BOKG", "  gyeongbokgung  "])(
    '"%s"로 검색하면 대소문자와 띄어쓰기가 달라도 찾는다',
    async (search) => {
      await savePlace("Gyeongbokgung Palace");
      await savePlace("Gyeongbok Gung Gate");
      await savePlace("Namsan Tower");

      expect((await getPage(`search: "${search}"`)).titles).toEqual([
        "Gyeongbok Gung Gate",
        "Gyeongbokgung Palace",
      ]);
    },
  );

  it("국문 제목도 띄어쓰기와 상관없이 찾는다", async () => {
    await savePlace("국립 중앙 박물관");
    await savePlace("남산서울타워");

    expect((await getPage('search: "중앙박물관"')).titles).toEqual([
      "국립 중앙 박물관",
    ]);
  });

  it("검색해도 비공개 여행지는 응답하지 않는다", async () => {
    await savePlace("경복궁", { isPublic: false });

    expect(await getPage('search: "경복궁"')).toEqual({
      titles: [],
      hasNextPage: false,
      endCursor: null,
    });
  });

  it.each(["", "   "])(
    "검색어가 비어 있으면(%j) 전체를 응답한다",
    async (search) => {
      await savePlace("경복궁");

      expect((await getPage(`search: "${search}"`)).titles).toEqual(["경복궁"]);
    },
  );

  it("%, _, 따옴표는 글자 그대로 검색한다", async () => {
    await savePlace("100% 체험관");
    await savePlace("king's road");
    await savePlace("경복궁");

    expect((await getPage('search: "%"')).titles).toEqual(["100% 체험관"]);
    expect((await getPage('search: "_"')).titles).toEqual([]);
    expect((await getPage(`search: "king's"`)).titles).toEqual(["king's road"]);
  });

  it("검색 결과도 겹치거나 빠지지 않고 이어 받는다", async () => {
    for (const title of ["궁 1", "산 1", "궁 2", "산 2", "궁 3"])
      await savePlace(title);

    const firstPage = await getPage('first: 2, search: "궁"');
    const secondPage = await getPage(
      `first: 2, search: "궁", after: "${firstPage.endCursor}"`,
    );

    expect(firstPage.titles).toEqual(["궁 3", "궁 2"]);
    expect(firstPage.hasNextPage).toBe(true);
    expect(secondPage.titles).toEqual(["궁 1"]);
    expect(secondPage.hasNextPage).toBe(false);
  });

  it.each(["first: 0", "first: 51", 'after: "abc"'])(
    "잘못된 인자 %s는 요청 오류로 응답한다",
    async (args) => {
      const { errors } = await request(args);
      expect(errors?.[0]?.extensions.code).toBe("BAD_REQUEST");
    },
  );
});

describe("places의 언어", () => {
  beforeEach(async () => {
    const palace = await savePlace("경복궁");
    await translate(palace.id, "Gyeongbokgung Palace", "Jongno-gu, Seoul");
    await savePlace("번역 전인 곳");
  });

  it.each(["", "lang: EN"])(
    "lang이 %j이면 번역이 있는 여행지만 영어로 응답한다",
    async (lang) => {
      const { data } = await request("first: 10", lang);

      expect(data!.places.edges.map(({ node }) => node)).toMatchObject([
        { title: "Gyeongbokgung Palace", address: "Jongno-gu, Seoul" },
      ]);
    },
  );

  it("lang이 KO이면 번역이 없는 여행지도 국문으로 응답한다", async () => {
    expect((await getPage("", "lang: KO")).titles).toEqual([
      "번역 전인 곳",
      "경복궁",
    ]);
  });

  it("고른 언어의 제목에서만 검색한다", async () => {
    const search = async (word: string, lang: string) =>
      (await getPage(`search: "${word}"`, lang)).titles;

    expect(await search("gyeongbok gung", "lang: EN")).toEqual([
      "Gyeongbokgung Palace",
    ]);
    expect(await search("경복궁", "lang: EN")).toEqual([]);
    expect(await search("경복궁", "lang: KO")).toEqual(["경복궁"]);
    expect(await search("gyeongbok gung", "lang: KO")).toEqual([]);
  });

  it("비공개 여행지는 번역이 있어도 응답하지 않는다", async () => {
    const hidden = await savePlace("비공개", { isPublic: false });
    await translate(hidden.id, "Hidden Place");

    expect((await getPage("", "lang: EN")).titles).toEqual([
      "Gyeongbokgung Palace",
    ]);
  });

  it("번역이 없는 여행지가 섞여 있어도 영어 목록을 빠짐없이 이어 받는다", async () => {
    const tower = await savePlace("남산서울타워");
    await translate(tower.id, "N Seoul Tower");

    const firstPage = await getPage("first: 1", "lang: EN");
    const secondPage = await getPage(
      `first: 1 after: "${firstPage.endCursor}"`,
      "lang: EN",
    );

    expect(firstPage).toMatchObject({
      titles: ["N Seoul Tower"],
      hasNextPage: true,
    });
    expect(secondPage).toMatchObject({
      titles: ["Gyeongbokgung Palace"],
      hasNextPage: false,
    });
  });
});
