import { Field, ID, ObjectType } from "@nestjs/graphql";
import { ImageLicense } from "../graphql/image-license.model.js";
import { PageInfo } from "../graphql/page-info.model.js";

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
