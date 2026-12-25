import { Field, ID, ObjectType } from "@nestjs/graphql";
import { ImageLicense } from "../graphql/image-license.model.js";
import { PageInfo } from "../graphql/page-info.model.js";
import { EventStatus } from "./event-status.js";

@ObjectType()
export class Event {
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

  @Field({ description: "한국 날짜. 예: 2026-12-25" })
  startDate!: string;

  @Field(() => String, {
    nullable: true,
    description: "한국 날짜. 없으면 시작일 하루만 진행합니다",
  })
  endDate!: string | null;

  @Field(() => EventStatus)
  status!: EventStatus;
}

@ObjectType()
export class EventEdge {
  @Field()
  cursor!: string;

  @Field()
  node!: Event;
}

@ObjectType()
export class EventConnection {
  @Field(() => [EventEdge])
  edges!: EventEdge[];

  @Field()
  pageInfo!: PageInfo;
}
