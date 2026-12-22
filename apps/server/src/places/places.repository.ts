import { Injectable } from "@nestjs/common";
import type { Cursor } from "../graphql/cursor.js";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class PlacesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 공개된 여행지를 최근에 저장된 순서로 가져옵니다.
   * after가 있으면 그다음 항목부터, search가 있으면 제목이 맞는 것만 가져옵니다.
   */
  async findPublic(limit: number, after: Cursor | null, search: string | null) {
    const publicPlaces = this.prisma.db.orm.public.Place.where({
      isPublic: true,
    });
    // 제목과 검색어 양쪽에서 공백을 빼고 소문자로 바꿔 비교합니다.
    const matched = search
      ? publicPlaces.where((place, { fns }) =>
          fns.raw`strpos(
            lower(regexp_replace(${place.title}, '[[:space:]]+', '', 'g')),
            lower(regexp_replace(${search}, '[[:space:]]+', '', 'g'))
          ) > 0`.returns("pg/bool@1"),
        )
      : publicPlaces;
    const places = matched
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
