import { Field, ID, ObjectType, registerEnumType } from "@nestjs/graphql";
import { PageInfo } from "../graphql/page-info.model.js";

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

@ObjectType()
export class Place {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field(() => String, { nullable: true })
  address!: string | null;

  @Field(() => String, { nullable: true })
  thumbnailUrl!: string | null;

  @Field(() => ImageLicense, { nullable: true })
  imageLicense!: `${ImageLicense}` | null;
}

@ObjectType()
export class PlaceEdge {
  @Field()
  cursor!: string;

  @Field()
  node!: Place;
}

@ObjectType()
export class PlaceConnection {
  @Field(() => [PlaceEdge])
  edges!: PlaceEdge[];

  @Field()
  pageInfo!: PageInfo;
}
