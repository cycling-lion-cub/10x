import { style } from "@vanilla-extract/css";

// 디자인 시스템을 정하기 전의 임시 모양입니다.
export const image = style({ maxWidth: 720 });

export const title = style({ margin: "8px 0 0" });

export const info = style({
  display: "grid",
  gridTemplateColumns: "max-content 1fr",
  gap: "12px 24px",
  margin: 0,
});

export const infoName = style({ color: "#555", lineHeight: 1.6 });

// 받은 글의 줄바꿈을 살리고, 긴 주소가 좁은 화면을 넘지 않게 합니다.
export const text = style({
  margin: 0,
  lineHeight: 1.6,
  whiteSpace: "pre-line",
  overflowWrap: "anywhere",
});

export const mapLinks = style({
  display: "flex",
  flexWrap: "wrap",
  gap: "8px 16px",
  marginTop: 8,
});
