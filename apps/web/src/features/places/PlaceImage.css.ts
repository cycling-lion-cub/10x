import { style } from "@vanilla-extract/css";

export const image = style({
  display: "block",
  width: "100%",
  aspectRatio: "3 / 2",
  // 공공누리 3유형은 변경 금지라서 자르지 않고, 남는 곳은 여백으로 둡니다.
  objectFit: "contain",
  background: "#eee",
});
