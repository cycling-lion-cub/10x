import { style } from "@vanilla-extract/css";

// 디자인 시스템을 정하기 전의 임시 모양입니다.
export const nav = style({
  display: "flex",
  gap: 16,
  flex: 1,
  // 화면이 좁으면 탭만 옆으로 밀어서 봅니다.
  minWidth: 0,
  overflowX: "auto",
});

export const tab = style({
  color: "#555",
  textDecoration: "none",
  selectors: {
    '&[aria-current="page"]': { color: "#000", fontWeight: 700 },
  },
});
