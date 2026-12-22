import { and } from "@10x/database";
import { Injectable } from "@nestjs/common";
import type { Cursor } from "../graphql/cursor.js";
import { Lang } from "../graphql/lang.js";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class PlacesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 공개된 여행지를 최근에 저장된 순서로 가져옵니다.
   * 영어면 번역이 있는 여행지만 번역된 제목과 주소로 가져옵니다.
   * after가 있으면 그다음 항목부터, search가 있으면 고른 언어의 제목이 맞는 것만 가져옵니다.
   */
  async findPublic(
    lang: Lang,
    limit: number,
    after: Cursor | null,
    search: string | null,
  ) {
    const matched = this.prisma.db.orm.public.Place.where((place, { fns }) => {
      // 제목과 검색어 양쪽에서 공백을 빼고 소문자로 바꿔 비교합니다.
      const matches = (title: typeof place.title, search: string) =>
        fns.raw`strpos(
          lower(regexp_replace(${title}, '[[:space:]]+', '', 'g')),
          lower(regexp_replace(${search}, '[[:space:]]+', '', 'g'))
        ) > 0`.returns("pg/bool@1");
      const isPublic = place.isPublic.eq(true);

      if (lang === Lang.KO) {
        return search ? and(isPublic, matches(place.title, search)) : isPublic;
      }
      const translated = place.translations.some((translation) => {
        const isEnglish = translation.language.eq("en");
        return search
          ? and(isEnglish, matches(translation.title, search))
          : isEnglish;
      });
      return and(isPublic, translated);
    });
    const page = matched
      .select(
        "id",
        "title",
        "address",
        "thumbnailUrl",
        "imageLicense",
        "createdAt",
      )
      .include("translations", (translations) =>
        translations.where({ language: "en" }).select("title", "address"),
      )
      .orderBy([(place) => place.createdAt.desc(), (place) => place.id.desc()])
      .limit(limit);
    const places = await (after ? page.cursor(after) : page).all();

    return places.map(({ translations, ...place }) =>
      lang === Lang.KO ? place : { ...place, ...translations[0]! },
    );
  }
}
