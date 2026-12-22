import { registerEnumType } from "@nestjs/graphql";

export enum Lang {
  EN = "EN",
  KO = "KO",
}

registerEnumType(Lang, {
  name: "Lang",
  description: "응답 언어",
  valuesMap: {
    EN: { description: "영어 번역. 번역이 없는 콘텐츠는 빠집니다" },
    KO: { description: "국문 원본" },
  },
});
