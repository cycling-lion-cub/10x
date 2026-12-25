import { expect, it } from "vitest";
import { googleMapUrl, naverMapUrl } from "./mapLinks";

it("구글 지도는 좌표로 열고, 좌표가 없으면 주소로 찾는다", () => {
  expect(googleMapUrl("서울", 37.5, 127)).toBe(
    "https://www.google.com/maps/search/?api=1&query=37.5%2C127",
  );
  expect(googleMapUrl("Seoul", null, null)).toBe(
    "https://www.google.com/maps/search/?api=1&query=Seoul",
  );
  expect(googleMapUrl(null, null, null)).toBeNull();
});

it("네이버 지도는 괄호의 동 이름을 뺀 주소로 찾는다", () => {
  expect(naverMapUrl("을지로 281 (을지로7가)")).toBe(
    `https://map.naver.com/p/search/${encodeURIComponent("을지로 281")}`,
  );
  expect(naverMapUrl(null)).toBeNull();
});
