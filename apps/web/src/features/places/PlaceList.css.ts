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
  overflow: "hidden",
  border: "1px solid #ddd",
  borderRadius: 8,
});

export const content = style({ padding: 16 });

export const title = style({ margin: 0, fontSize: 18 });

export const address = style({ margin: "8px 0 0", color: "#555" });
