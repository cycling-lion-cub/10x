import { afterEach, expect, it, vi } from "vitest";
import { PlacesDocument } from "./generated/graphql";
import { request } from "./request";

const respond = (body: unknown, status = 200) => {
  const fetch = vi.fn(async () => Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};

afterEach(() => vi.unstubAllGlobals());

it("쿼리와 변수를 /graphql로 보내고 data를 돌려준다", async () => {
  const data = { places: { edges: [], pageInfo: { hasNextPage: false } } };
  const fetch = respond({ data });

  await expect(request(PlacesDocument, { lang: "EN" })).resolves.toEqual(data);

  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe("/graphql");
  expect(JSON.parse(init.body as string)).toEqual({
    query: expect.stringContaining("query Places"),
    variables: { lang: "EN" },
  });
});

it("200이어도 errors가 있으면 실패로 처리한다", async () => {
  respond({ data: null, errors: [{ message: "잘못된 커서" }] });

  await expect(request(PlacesDocument, { lang: "EN" })).rejects.toThrow(
    "잘못된 커서",
  );
});

it("server가 응답하지 못하면 실패로 처리한다", async () => {
  respond({}, 500);

  await expect(request(PlacesDocument, { lang: "EN" })).rejects.toThrow("500");
});
