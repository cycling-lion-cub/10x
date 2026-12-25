import { createDatabase, type Database } from "@10x/database";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

let db: Database;

beforeAll(() => {
  db = createDatabase(process.env.DATABASE_URL!);
});

afterAll(() => db.close());

beforeEach(async () => {
  await db.orm.public.Event.where((event) => event.id.isNotNull()).deleteAll();
});

const createEvent = (endDate: string | null = "2026-12-31") =>
  db.orm.public.Event.create({
    tourApiId: "1",
    title: "서울빛초롱축제",
    startDate: "2026-12-12",
    endDate,
    tourApiModifiedAt: new Date("2026-01-01T00:00:00Z"),
  });

const translate = (eventId: string, title: string) =>
  db.orm.public.EventTranslation.create({
    eventId,
    language: "en",
    title,
    sourceModifiedAt: new Date("2026-01-01T00:00:00Z"),
  });

it("시작일과 종료일은 저장한 날짜 그대로 읽힌다", async () => {
  await createEvent();

  expect(await db.orm.public.Event.first()).toMatchObject({
    startDate: "2026-12-12",
    endDate: "2026-12-31",
  });
});

it("종료일, 좌표, 이미지, 소개글이 없는 행사도 저장된다", async () => {
  await createEvent(null);

  expect(await db.orm.public.Event.first()).toMatchObject({
    endDate: null,
    latitude: null,
    imageUrl: null,
    overview: null,
  });
});

it("같은 TourAPI ID로 두 번 저장하면 DB가 막는다", async () => {
  await createEvent();

  await expect(createEvent()).rejects.toMatchObject({ sqlState: "23505" });
});

it("같은 행사에 같은 언어 번역을 두 번 저장하면 DB가 막는다", async () => {
  const { id } = await createEvent();
  await translate(id, "Seoul Lantern Festival");

  await expect(translate(id, "Lantern Festival")).rejects.toMatchObject({
    sqlState: "23505",
  });
});

it("행사가 지워지면 번역도 함께 지워진다", async () => {
  const { id } = await createEvent();
  await translate(id, "Seoul Lantern Festival");

  await db.orm.public.Event.where({ id }).deleteAll();

  expect(await db.orm.public.EventTranslation.all()).toEqual([]);
});
