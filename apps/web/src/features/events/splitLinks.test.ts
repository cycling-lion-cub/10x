import { expect, it } from "vitest";
import { splitLinks } from "./splitLinks";

it("글 안의 주소만 링크로 나눈다", () => {
  expect(
    splitLinks(
      "공식 홈페이지 https://example.com/\n인스타그램 www.example.com/a",
    ),
  ).toEqual([
    { text: "공식 홈페이지 " },
    { text: "https://example.com/", href: "https://example.com/" },
    { text: "\n인스타그램 " },
    { text: "www.example.com/a", href: "https://www.example.com/a" },
  ]);
});

it("주소가 없으면 글 그대로 둔다", () => {
  expect(splitLinks("홈페이지 없음")).toEqual([{ text: "홈페이지 없음" }]);
});

it("웹 주소가 아닌 것은 링크로 만들지 않는다", () => {
  expect(splitLinks("javascript:alert(1)")).toEqual([
    { text: "javascript:alert(1)" },
  ]);
});
