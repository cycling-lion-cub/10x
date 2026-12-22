import { Args, Int, Query, Resolver } from "@nestjs/graphql";
import { PlaceConnection } from "./places.model.js";
import { PlacesService } from "./places.service.js";

@Resolver()
export class PlacesResolver {
  constructor(private readonly placesService: PlacesService) {}

  @Query(() => PlaceConnection, { description: "공개된 여행지 목록" })
  places(
    @Args("first", { type: () => Int, defaultValue: 20 }) first: number,
    @Args("after", { type: () => String, nullable: true })
    after?: string | null,
    @Args("search", {
      type: () => String,
      nullable: true,
      description: "제목 검색어. 대소문자와 띄어쓰기를 구분하지 않습니다.",
    })
    search?: string | null,
  ): Promise<PlaceConnection> {
    return this.placesService.findPage(first, after, search);
  }
}
