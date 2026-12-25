import { Injectable } from "@nestjs/common";
import { findChanges } from "../contents/find-changes.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { CollectedPlace } from "./to-place.js";

@Injectable()
export class PlacesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 처음 보는 여행지는 추가하고, TourAPI 수정일이 바뀐 여행지는 갱신합니다.
   * 중간에 실패하면 하나도 저장하지 않습니다.
   */
  saveAll(places: CollectedPlace[]) {
    return this.prisma.db.transaction(async (tx) => {
      const { Place } = tx.orm.public;
      const saved = await Place.where((place) =>
        place.tourApiId.in(places.map(({ tourApiId }) => tourApiId)),
      )
        .select("tourApiId", "tourApiModifiedAt")
        .all();
      const { added, updated } = findChanges(places, saved);

      for (const place of added) await Place.create(place);
      for (const { tourApiId, ...changes } of updated)
        await Place.where({ tourApiId }).updateFirst(changes);
      return { added: added.length, updated: updated.length };
    });
  }
}
