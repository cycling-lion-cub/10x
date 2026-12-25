import { Args, ID, Int, Query, Resolver } from "@nestjs/graphql";
import { Lang } from "../graphql/lang.js";
import { EventConnection, EventDetail } from "./events.model.js";
import { EventsService } from "./events.service.js";

@Resolver()
export class EventsResolver {
  constructor(private readonly eventsService: EventsService) {}

  @Query(() => EventDetail, {
    nullable: true,
    description:
      "행사 상세. 없거나 공개되지 않은 행사, 고른 언어의 번역이 없는 행사는 null입니다",
  })
  event(
    @Args("id", { type: () => ID }) id: string,
    @Args("lang", { type: () => Lang, defaultValue: Lang.EN }) lang: Lang,
  ): Promise<EventDetail | null> {
    return this.eventsService.findOne(id, lang);
  }

  @Query(() => EventConnection, { description: "공개된 행사 목록" })
  events(
    @Args("lang", { type: () => Lang, defaultValue: Lang.EN }) lang: Lang,
    @Args("first", { type: () => Int, defaultValue: 20 }) first: number,
    @Args("includeEnded", {
      defaultValue: false,
      description: "true이면 끝난 행사도 뒤쪽에 함께 응답합니다.",
    })
    includeEnded: boolean,
    @Args("after", { type: () => String, nullable: true })
    after?: string | null,
    @Args("search", {
      type: () => String,
      nullable: true,
      description:
        "고른 언어의 제목에서 찾습니다. 대소문자와 띄어쓰기를 구분하지 않습니다.",
    })
    search?: string | null,
  ): Promise<EventConnection> {
    return this.eventsService.findPage(
      lang,
      first,
      includeEnded,
      after,
      search,
    );
  }
}
