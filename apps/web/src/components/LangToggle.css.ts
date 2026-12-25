import { style, styleVariants } from "@vanilla-extract/css";

const WIDTH = 64;
export const SLIDE = { duration: 250, easing: "ease" };

// 디자인 시스템을 정하기 전의 임시 모양입니다.
export const toggle = style({
  position: "relative",
  display: "flex",
  // 화면이 좁아도 줄어들지 않고, 탭 쪽이 옆으로 밀립니다.
  flexShrink: 0,
  padding: 3,
  borderRadius: 999,
  background: "#eee",
});

const thumbBase = style({
  position: "absolute",
  top: 3,
  bottom: 3,
  left: 3,
  width: WIDTH,
  borderRadius: 999,
  background: "#222",
  transition: `transform ${SLIDE.duration}ms ${SLIDE.easing}`,
  "@media": {
    "(prefers-reduced-motion: reduce)": { transition: "none" },
  },
});

export const POSITION = {
  en: "translateX(0)",
  ko: `translateX(${WIDTH}px)`,
};

/** 지금 언어 뒤에 깔리는 배경입니다. */
export const thumb = styleVariants(POSITION, (transform) => [
  thumbBase,
  { transform },
]);

export const lang = style({
  position: "relative",
  width: WIDTH,
  padding: "6px 0",
  borderRadius: 999,
  color: "#555",
  fontSize: 14,
  textAlign: "center",
  textDecoration: "none",
  selectors: {
    '&[aria-current="true"]': { color: "#fff" },
  },
});
