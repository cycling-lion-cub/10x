import { Args, Int, Query, Resolver } from "@nestjs/graphql";
import { Lang } from "../graphql/lang.js";
import { PlaceConnection } from "./places.model.js";
import { PlacesService } from "./places.service.js";

@Resolver()
export class PlacesResolver {
  constructor(private readonly placesService: PlacesService) {}

  @Query(() => PlaceConnection, { description: "공개된 여행지 목록" })
  places(
    @Args("lang", { type: () => Lang, defaultValue: Lang.EN }) lang: Lang,
    @Args("first", { type: () => Int, defaultValue: 20 }) first: number,
    @Args("after", { type: () => String, nullable: true })
    after?: string | null,
    @Args("search", {
      type: () => String,
      nullable: true,
      description:
        "고른 언어의 제목에서 찾습니다. 대소문자와 띄어쓰기를 구분하지 않습니다.",
    })
    search?: string | null,
  ): Promise<PlaceConnection> {
    return this.placesService.findPage(lang, first, after, search);
  }
}
