import { style } from "@vanilla-extract/css";

// 디자인 시스템을 정하기 전의 임시 모양입니다.
export const list = style({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
  gap: 16,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const card = style({
  position: "relative",
  overflow: "hidden",
  border: "1px solid #ddd",
  borderRadius: 8,
});

export const content = style({ padding: 16 });

export const title = style({ margin: 0, fontSize: 18 });

// 링크는 제목에만 걸고, 누를 수 있는 곳을 카드 전체로 넓힙니다. 화면 낭독기가 카드의 글을 모두 링크 이름으로 읽지 않게 하기 위해서입니다.
export const link = style({
  color: "inherit",
  textDecoration: "none",
  "::after": { content: "", position: "absolute", inset: 0 },
  ":focus-visible": { outline: "none" },
  selectors: {
    "&:focus-visible::after": {
      outline: "2px solid #000",
      outlineOffset: -2,
      borderRadius: 8,
    },
  },
});

export const address = style({ margin: "8px 0 0", color: "#555" });
