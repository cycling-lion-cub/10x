import { Injectable } from "@nestjs/common";
import type { Cursor } from "../graphql/cursor.js";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class PlacesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** 공개된 여행지를 최근에 저장된 순서로 가져옵니다. after가 있으면 그다음 항목부터입니다. */
  async findPublic(limit: number, after: Cursor | null) {
    const places = this.prisma.db.orm.public.Place.where({ isPublic: true })
      .select(
        "id",
        "title",
        "address",
        "thumbnailUrl",
        "imageLicense",
        "createdAt",
      )
      .orderBy([(place) => place.createdAt.desc(), (place) => place.id.desc()])
      .limit(limit);

    return await (after ? places.cursor(after) : places).all();
  }
}
