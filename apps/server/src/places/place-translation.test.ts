import { createDatabase, type Database } from "@10x/database";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

let db: Database;
let placeId: string;

beforeAll(() => {
  db = createDatabase(process.env.DATABASE_URL!);
});

afterAll(() => db.close());

beforeEach(async () => {
  await db.orm.public.Place.where((place) => place.id.isNotNull()).deleteAll();
  const place = await db.orm.public.Place.create({
    tourApiId: "1",
    type: "attraction",
    title: "경복궁",
    tourApiModifiedAt: new Date("2026-01-01T00:00:00Z"),
  });
  placeId = place.id;
});

const translate = (title: string) =>
  db.orm.public.PlaceTranslation.create({
    placeId,
    language: "en",
    title,
    sourceModifiedAt: new Date("2026-01-01T00:00:00Z"),
  });

it("같은 여행지에 같은 언어 번역을 두 번 저장하면 DB가 막는다", async () => {
  await translate("Gyeongbokgung Palace");

  await expect(translate("Gyeongbok Palace")).rejects.toMatchObject({
    sqlState: "23505",
  });
});

it("여행지를 조회할 때 번역을 함께 가져온다", async () => {
  await translate("Gyeongbokgung Palace");

  const place = await db.orm.public.Place.where({ id: placeId })
    .include("translations")
    .first();

  expect(place).toMatchObject({
    title: "경복궁",
    translations: [
      { language: "en", title: "Gyeongbokgung Palace", address: null },
    ],
  });
});

it("여행지가 지워지면 번역도 함께 지워진다", async () => {
  await translate("Gyeongbokgung Palace");

  await db.orm.public.Place.where({ id: placeId }).deleteAll();

  expect(await db.orm.public.PlaceTranslation.all()).toEqual([]);
});
