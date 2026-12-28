import type { INestApplicationContext } from "@nestjs/common";
import { Logger } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AppModule } from "../app.module.js";
import { EventDetailsService } from "../events/event-details.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { TourApiCallLimitError, TourApiService } from "./tour-api.service.js";

let app: INestApplicationContext | undefined;

beforeEach(() => {
  vi.spyOn(Logger.prototype, "log").mockImplementation(() => {});
  vi.spyOn(Logger.prototype, "warn").mockImplementation(() => {});
});

afterEach(async () => {
  await app?.close();
  app = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

/** 호출 수 제한을 바꿔 프로그램을 새로 켭니다. */
async function start(limit: string) {
  vi.stubEnv("TOURAPI_CALL_LIMIT", limit);
  app = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app.enableShutdownHooks();
  return app;
}

const ok = {
  response: {
    header: { resultCode: "0000", resultMsg: "OK" },
    body: { items: { item: [{ overview: "소개" }] }, totalCount: 1 },
  },
};

function respond(...bodies: unknown[]) {
  const fetch = vi.fn(async () => Response.json(bodies.shift() ?? ok));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

it("제한에 닿으면 TourAPI를 더 부르지 않고, 실패한 호출도 횟수에 넣는다", async () => {
  const tourApi = (await start("2")).get(TourApiService);
  const fetch = respond({ resultCode: "99" });

  await expect(tourApi.findOverview("1")).rejects.toThrow("요청 실패");
  await tourApi.findOverview("2");
  await expect(tourApi.findOverview("3")).rejects.toThrow(
    TourApiCallLimitError,
  );

  expect(fetch).toHaveBeenCalledTimes(2);
  expect(tourApi.callCount).toBe(2);
});

it("비워 두면 950번까지 부른다", async () => {
  const tourApi = (await start("")).get(TourApiService);
  const fetch = respond();

  for (let id = 1; id <= 950; id++) await tourApi.findOverview(String(id));
  await expect(tourApi.findOverview("951")).rejects.toThrow("950번");

  expect(fetch).toHaveBeenCalledTimes(950);
});

it.each(["0", "-1", "1.5", "많이"])(
  "제한에 %s을(를) 적으면 시작하지 않는다",
  async (limit) => {
    await expect(start(limit)).rejects.toThrow("TOURAPI_CALL_LIMIT");
  },
);

it("제한 때문에 못 받은 행사는 실패로 기록하지 않고, 다음 실행에서 이어 받는다", async () => {
  const first = await start("2");
  const { Event, EventDetailStatus } = first.get(PrismaService).db.orm.public;
  await Event.where((event) => event.id.isNotNull()).deleteAll();
  for (const tourApiId of ["1", "2", "3"]) {
    await Event.create({
      tourApiId,
      title: `행사 ${tourApiId}`,
      startDate: "2026-12-20",
      tourApiModifiedAt: new Date("2026-12-24T00:00:00Z"),
    });
  }
  respond();

  await expect(
    first.get(EventDetailsService).collectOverviews(),
  ).rejects.toThrow(TourApiCallLimitError);
  expect(await EventDetailStatus.all()).toMatchObject([
    { failureCount: 0, lastError: null },
    { failureCount: 0, lastError: null },
  ]);
  await first.close();

  const second = await start("2");
  expect(await second.get(EventDetailsService).collectOverviews()).toEqual({
    pending: 1,
    saved: 1,
    failed: 0,
  });
});
