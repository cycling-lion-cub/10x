import { Injectable } from "@nestjs/common";
import { decodeCursor, encodeCursor } from "../graphql/cursor.js";
import type { Lang } from "../graphql/lang.js";
import { parsePageArgs, toConnection } from "../graphql/page.js";
import type { PlaceConnection } from "./places.model.js";
import { PlacesRepository } from "./places.repository.js";

@Injectable()
export class PlacesService {
  constructor(private readonly placesRepository: PlacesRepository) {}

  async findPage(
    lang: Lang,
    first: number,
    after?: string | null,
    search?: string | null,
  ): Promise<PlaceConnection> {
    const cursor = parsePageArgs(first, after, decodeCursor);
    const places = await this.placesRepository.findPublic(
      lang,
      first + 1,
      cursor,
      search?.trim() || null,
    );
    return toConnection(places, first, encodeCursor);
  }
}
