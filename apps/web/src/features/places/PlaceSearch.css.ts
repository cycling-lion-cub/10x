import { style } from "@vanilla-extract/css";

// 디자인 시스템을 정하기 전의 임시 모양입니다.
export const form = style({ display: "flex", gap: 8, marginBottom: 24 });

export const input = style({ flex: 1, maxWidth: 400, padding: 8 });
