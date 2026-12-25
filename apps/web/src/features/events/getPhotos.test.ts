import { expect, it } from "vitest";
import { getPhotos } from "./getPhotos";

const images = [{ url: "a" }, { url: "b" }, { url: "c" }];

it("대표 이미지를 맨 앞에 두고 나머지는 받은 순서대로 둔다", () => {
  expect(getPhotos("main", images)).toEqual(["main", "a", "b", "c"]);
});

it("대표 이미지가 목록에도 있으면 한 번만 넣는다", () => {
  expect(getPhotos("b", images)).toEqual(["b", "a", "c"]);
});

it("대표 이미지나 목록이 없어도 된다", () => {
  expect(getPhotos(null, images)).toEqual(["a", "b", "c"]);
  expect(getPhotos("main", [])).toEqual(["main"]);
  expect(getPhotos(null, [])).toEqual([]);
});
