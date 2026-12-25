import { registerEnumType } from "@nestjs/graphql";

export enum ImageLicense {
  Type1 = "Type1",
  Type3 = "Type3",
}

registerEnumType(ImageLicense, {
  name: "ImageLicense",
  description: "공공누리 유형",
  valuesMap: {
    Type1: { description: "출처 표시" },
    Type3: { description: "출처 표시, 변경 금지" },
  },
});
