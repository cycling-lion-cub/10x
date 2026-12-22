import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, expect, it } from "vitest";
import { AppModule } from "../app.module.js";

let app: INestApplication;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = module.createNestApplication();
  await app.listen(0, "127.0.0.1");
});

afterAll(() => app.close());

it("GET /health는 서버가 켜져 있으면 ok를 응답한다", async () => {
  const response = await fetch(`${await app.getUrl()}/health`);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});
