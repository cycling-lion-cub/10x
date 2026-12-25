import { style } from "@vanilla-extract/css";

// 디자인 시스템을 정하기 전의 임시 모양입니다.
export const label = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  width: "fit-content",
  margin: "0 0 16px auto",
});
