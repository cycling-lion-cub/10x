import { style } from "@vanilla-extract/css";

// 화면이 좁으면 체크박스가 검색창 아래로 내려갑니다.
export const controls = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "8px 16px",
  marginBottom: 24,
});
