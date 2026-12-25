import { globalStyle, style } from "@vanilla-extract/css";

// 디자인 시스템을 정하기 전의 임시 모양입니다.
const WIDE = "(min-width: 744px)";

// 한 장씩 옆으로 넘기는 보기입니다.
export const carousel = style({ position: "relative", maxWidth: 720 });

// 다섯 장 이상이면 넓은 화면에서는 모아 보기(grid)를 대신 보여 줍니다.
export const narrowOnly = style({
  "@media": { [WIDE]: { display: "none" } },
});

export const track = style({
  display: "flex",
  overflowX: "auto",
  // 마지막 사진에서 더 밀어도 앞 화면으로 돌아가지 않게 합니다.
  overscrollBehaviorX: "contain",
  scrollSnapType: "x mandatory",
  scrollbarWidth: "none",
  "@media": {
    "(prefers-reduced-motion: no-preference)": { scrollBehavior: "smooth" },
  },
});

export const slide = style({
  flex: "0 0 100%",
  scrollSnapAlign: "start",
  scrollSnapStop: "always",
});

export const counter = style({
  position: "absolute",
  right: 12,
  bottom: 12,
  padding: "4px 10px",
  borderRadius: 4,
  background: "rgb(0 0 0 / 65%)",
  color: "#fff",
  fontSize: 14,
  pointerEvents: "none",
});

const arrow = style({
  display: "none",
  position: "absolute",
  top: "50%",
  width: 36,
  height: 36,
  padding: 0,
  border: "1px solid #ddd",
  borderRadius: "50%",
  background: "#fff",
  fontSize: 20,
  lineHeight: 1,
  transform: "translateY(-50%)",
  cursor: "pointer",
  "@media": { [WIDE]: { display: "block" } },
  ":disabled": { opacity: 0.4, cursor: "default" },
});
export const previous = style([arrow, { left: 12 }]);
export const next = style([arrow, { right: 12 }]);

// 큰 사진 한 장과 작은 사진 네 장입니다. 전체를 3:1로 두면 다섯 칸이 모두 3:2에 가깝습니다.
export const grid = style({
  display: "none",
  position: "relative",
  gridTemplateColumns: "2fr 1fr 1fr",
  gridTemplateRows: "1fr 1fr",
  gap: 8,
  aspectRatio: "3 / 1",
  overflow: "hidden",
  borderRadius: 12,
  "@media": { [WIDE]: { display: "grid" } },
});

export const gridPhoto = style({
  minWidth: 0,
  minHeight: 0,
  padding: 0,
  border: "none",
  background: "none",
  cursor: "pointer",
  // 모서리를 둥글게 자르는 칸 안에서도 포커스 표시가 보이게 안쪽에 그립니다.
  ":focus-visible": { outline: "3px solid #000", outlineOffset: -3 },
  selectors: { "&:first-child": { gridRow: "span 2" } },
});

export const gridImage = style({
  display: "block",
  width: "100%",
  height: "100%",
  // 공공누리 3유형은 변경 금지라서 자르지 않습니다.
  objectFit: "contain",
  background: "#eee",
});

export const showAll = style({
  position: "absolute",
  right: 16,
  bottom: 16,
  padding: "8px 14px",
  border: "1px solid #222",
  borderRadius: 8,
  background: "#fff",
  cursor: "pointer",
});

export const dialog = style({
  boxSizing: "border-box",
  width: "100%",
  maxWidth: "none",
  height: "100%",
  maxHeight: "none",
  margin: 0,
  padding: "0 24px 24px",
  border: "none",
});

// 전체 보기가 열려 있는 동안 뒤의 화면이 함께 움직이지 않게 합니다.
globalStyle(`html:has(${dialog}[open])`, { overflow: "hidden" });

export const dialogHeader = style({
  position: "sticky",
  top: 0,
  padding: "16px 0",
  background: "#fff",
});

export const allPhotos = style({
  display: "grid",
  gap: 16,
  maxWidth: 900,
  margin: "0 auto",
});

export const fullImage = style({
  display: "block",
  // 누른 사진으로 옮길 때, 위에 붙어 있는 닫기 줄에 가리지 않게 합니다.
  scrollMarginTop: 72,
  // 작은 사진은 늘리면 흐려져서 원래 크기까지만 보여 줍니다.
  maxWidth: "100%",
  justifySelf: "center",
  // 받기 전에는 크기를 몰라서, 모든 사진을 한꺼번에 받지 않도록 자리를 둡니다.
  minWidth: 200,
  minHeight: 200,
  background: "#eee",
});
