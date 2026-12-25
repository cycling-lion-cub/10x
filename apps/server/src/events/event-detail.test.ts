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

let app: INestApplication;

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

beforeEach(async () => {
  await orm()
    .Event.where((event) => event.id.isNotNull())
    .deleteAll();
  vi.useFakeTimers({
    toFake: ["Date"],
    now: new Date("2026-12-25T12:00:00+09:00"),
  });
});

afterEach(() => {
  vi.useRealTimers();
});

const details = {
  overview: "첫 줄\n둘째 줄",
  addressDetail: "청계광장",
  latitude: 37.5,
  longitude: 127,
  imageUrl: "https://example.com/main.jpg",
  venue: "청계천",
  hours: "18:00~23:00",
  fee: "- 성인 12,000원- 유아 무료",
  program: "빛 조형물 전시",
  ageLimit: "전 연령",
  duration: "60분",
  phone: "02-000-0000",
  homepage: "공식 홈페이지 https://example.com",
};
const base = {
  tourApiId: "1",
  title: "빛 축제",
  address: "서울특별시 중구",
  startDate: "2026-12-11",
  endDate: "2027-01-31",
  tourApiModifiedAt: new Date("2026-01-01T00:00:00Z"),
};

/** null을 보내면 lang을 생략합니다. */
async function getEvent(id: string, lang: "KO" | "EN" | null = "KO") {
  const response = await fetch(`${await app.getUrl()}/graphql`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query: `query ($id: ID!) { event(id: $id ${lang ? `lang: ${lang}` : ""}) {
        id title address thumbnailUrl imageLicense startDate endDate status
        overview addressDetail latitude longitude imageUrl
        images { url thumbnailUrl license }
        venue hours fee program ageLimit duration phone homepage
      } }`,
      variables: { id },
    }),
  });
  const { data, errors } = (await response.json()) as {
    data?: { event: Record<string, unknown> | null };
    errors?: unknown[];
  };
  expect(errors).toBeUndefined();
  return data!.event;
}

describe("event", () => {
  it("저장된 상세를 그대로 응답하고, 이미지는 순서대로 응답한다", async () => {
    const { id } = await orm().Event.create({ ...base, ...details });
    // 저장한 순서와 보여 줄 순서를 다르게 합니다.
    for (const position of [2, 1]) {
      await orm().EventImage.create({
        eventId: id,
        position,
        url: `https://example.com/${position}.jpg`,
        license: "Type3",
      });
    }

    expect(await getEvent(id)).toEqual({
      id,
      title: "빛 축제",
      address: "서울특별시 중구",
      thumbnailUrl: null,
      imageLicense: null,
      startDate: "2026-12-11",
      endDate: "2027-01-31",
      status: "ONGOING",
      ...details,
      images: [1, 2].map((position) => ({
        url: `https://example.com/${position}.jpg`,
        thumbnailUrl: null,
        license: "Type3",
      })),
    });
  });

  it("상세를 아직 받지 않은 행사는 null과 빈 이미지 목록으로 응답한다", async () => {
    const { id } = await orm().Event.create(base);

    expect(await getEvent(id)).toMatchObject({
      title: "빛 축제",
      overview: null,
      fee: null,
      images: [],
    });
  });

  it("끝난 행사도 응답한다", async () => {
    const { id } = await orm().Event.create({ ...base, endDate: "2026-12-24" });

    expect(await getEvent(id)).toMatchObject({ status: "ENDED" });
  });

  it("lang을 생략하면 영어 번역을 응답하고, 번역이 없는 칸은 null이다", async () => {
    const { id } = await orm().Event.create({ ...base, ...details });
    expect(await getEvent(id, null)).toBeNull();

    await orm().EventTranslation.create({
      eventId: id,
      language: "en",
      title: "Light Festival",
      address: "Jung-gu, Seoul",
      overview: "First line",
      sourceModifiedAt: base.tourApiModifiedAt,
    });
    expect(await getEvent(id, null)).toMatchObject({
      title: "Light Festival",
      address: "Jung-gu, Seoul",
      overview: "First line",
      addressDetail: null,
      venue: null,
      hours: null,
      fee: null,
      program: null,
      ageLimit: null,
      duration: null,
      phone: details.phone,
      homepage: details.homepage,
      latitude: 37.5,
    });
  });

  it("없는 행사, 비공개 행사, ID 모양이 아닌 값은 null이다", async () => {
    const { id } = await orm().Event.create({ ...base, isPublic: false });

    expect(await getEvent(id)).toBeNull();
    expect(await getEvent("00000000-0000-7000-8000-000000000000")).toBeNull();
    expect(await getEvent("abc")).toBeNull();
  });
});
