import { style } from "@vanilla-extract/css";

// 디자인 시스템을 정하기 전의 임시 모양입니다.
export const header = style({
  display: "flex",
  alignItems: "center",
  gap: 16,
  maxWidth: 1080,
  margin: "0 auto",
  padding: "16px 24px",
});
