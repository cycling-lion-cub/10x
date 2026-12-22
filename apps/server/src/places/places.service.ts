import { BadRequestException, Injectable } from "@nestjs/common";
import { decodeCursor, encodeCursor } from "../graphql/cursor.js";
import type { Lang } from "../graphql/lang.js";
import type { PlaceConnection } from "./places.model.js";
import { PlacesRepository } from "./places.repository.js";

const MAX_PAGE_SIZE = 50;

@Injectable()
export class PlacesService {
  constructor(private readonly placesRepository: PlacesRepository) {}

  async findPage(
    lang: Lang,
    first: number,
    after?: string | null,
    search?: string | null,
  ): Promise<PlaceConnection> {
    if (first < 1 || first > MAX_PAGE_SIZE) {
      throw new BadRequestException(
        `first는 1부터 ${MAX_PAGE_SIZE}까지 쓸 수 있습니다.`,
      );
    }
    const cursor = after ? decodeCursor(after) : null;
    if (after && !cursor) {
      throw new BadRequestException("after가 올바른 커서가 아닙니다.");
    }

    // 하나 더 가져와서 다음 페이지가 있는지 확인합니다.
    const places = await this.placesRepository.findPublic(
      lang,
      first + 1,
      cursor,
      search?.trim() || null,
    );
    const edges = places
      .slice(0, first)
      .map((place) => ({ cursor: encodeCursor(place), node: place }));

    return {
      edges,
      pageInfo: {
        hasNextPage: places.length > first,
        endCursor: edges.at(-1)?.cursor ?? null,
      },
    };
  }
}
