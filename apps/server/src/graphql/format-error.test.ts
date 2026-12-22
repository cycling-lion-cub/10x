import {
  type INestApplication,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { Test } from "@nestjs/testing";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  it,
  type MockInstance,
  vi,
} from "vitest";
import { AppModule } from "../app.module.js";
import { PlacesRepository } from "../places/places.repository.js";

let app: INestApplication;
let log: MockInstance<Logger["error"]>;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = module.createNestApplication();
  await app.listen(0, "127.0.0.1");
});

afterAll(() => app.close());

beforeEach(() => {
  log = vi.spyOn(Logger.prototype, "error").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

async function requestWith(error: Error) {
  vi.spyOn(app.get(PlacesRepository), "findPublic").mockRejectedValue(error);
  const response = await fetch(`${await app.getUrl()}/graphql`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query: "{ places { edges { cursor } } }" }),
  });
  return response.text();
}

it.each([
  new Error("내부 정보"),
  new InternalServerErrorException("내부 정보"),
])("예상하지 못한 오류는 기록에만 남기고 응답에서는 가린다", async (error) => {
  const body = await requestWith(error);

  expect(body).not.toContain("내부 정보");
  expect(JSON.parse(body).errors[0]).toMatchObject({
    message: "서버에 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.",
    path: ["places"],
    extensions: { code: "INTERNAL_SERVER_ERROR" },
  });
  expect(log).toHaveBeenCalledWith(expect.stringMatching(/places.*내부 정보/));
});

it("요청한 쪽이 고칠 수 있는 오류는 문구를 그대로 응답한다", async () => {
  const body = await requestWith(new NotFoundException("없는 여행지입니다."));

  expect(JSON.parse(body).errors[0].message).toBe("없는 여행지입니다.");
  expect(log).not.toHaveBeenCalled();
});
