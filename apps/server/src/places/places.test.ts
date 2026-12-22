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

async function request(args = "") {
  const response = await fetch(`${await app.getUrl()}/graphql`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query: `{ places${args} {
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

async function getPage(args?: string) {
  const { data } = await request(args);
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
        after ? `(first: 2, after: "${after}")` : "(first: 2)",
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
    const firstPage = await getPage("(first: 1)");
    await savePlace("방금 저장된 곳");

    const secondPage = await getPage(
      `(first: 1, after: "${firstPage.endCursor}")`,
    );

    expect(firstPage.titles).toEqual(["최근 곳"]);
    expect(secondPage.titles).toEqual(["오래된 곳"]);
  });

  it.each(["(first: 0)", "(first: 51)", '(after: "abc")'])(
    "잘못된 인자 %s는 요청 오류로 응답한다",
    async (args) => {
      const { errors } = await request(args);
      expect(errors?.[0]?.extensions.code).toBe("BAD_REQUEST");
    },
  );
});
