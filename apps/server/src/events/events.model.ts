import { Field, Float, ID, ObjectType } from "@nestjs/graphql";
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
export class EventImage {
  @Field()
  url!: string;

  @Field(() => String, { nullable: true })
  thumbnailUrl!: string | null;

  @Field(() => ImageLicense, { nullable: true })
  license!: `${ImageLicense}` | null;
}

/** 상세 화면에서만 쓰는 칸을 목록의 칸에 더합니다. */
@ObjectType({
  description:
    "행사 상세. 글은 TourAPI에서 받은 그대로이고, 없던 값은 null입니다",
})
export class EventDetail extends Event {
  @Field(() => String, { nullable: true, description: "소개글" })
  overview!: string | null;

  @Field(() => String, { nullable: true })
  addressDetail!: string | null;

  @Field(() => Float, { nullable: true })
  latitude!: number | null;

  @Field(() => Float, { nullable: true })
  longitude!: number | null;

  @Field(() => String, { nullable: true, description: "대표 이미지 원본" })
  imageUrl!: string | null;

  @Field(() => [EventImage], {
    description:
      "보여 줄 순서대로 있습니다. 대표 이미지도 들어 있을 수 있습니다",
  })
  images!: EventImage[];

  @Field(() => String, { nullable: true, description: "장소의 이름" })
  venue!: string | null;

  @Field(() => String, { nullable: true, description: "시간" })
  hours!: string | null;

  @Field(() => String, { nullable: true })
  fee!: string | null;

  @Field(() => String, { nullable: true })
  program!: string | null;

  @Field(() => String, { nullable: true })
  ageLimit!: string | null;

  @Field(() => String, { nullable: true, description: "관람에 걸리는 시간" })
  duration!: string | null;

  @Field(() => String, { nullable: true })
  phone!: string | null;

  @Field(() => String, {
    nullable: true,
    description: "주소에 설명이 섞여 있기도 합니다",
  })
  homepage!: string | null;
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
