import { and, type EventFields, type QueryFunctions } from "@10x/database";
import { Injectable } from "@nestjs/common";
import { Lang } from "../graphql/lang.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { EventCursor } from "./events.cursor.js";

@Injectable()
export class EventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 공개된 행사를 진행 중, 예정, 종료 순서로 가져옵니다. 같은 상태에서는 시작일이 오늘과 가까운 것이 먼저입니다.
   * 영어면 번역이 있는 행사만 번역된 제목과 주소로 가져옵니다.
   * after가 있으면 그다음 항목부터, search가 있으면 고른 언어의 제목이 맞는 것만 가져옵니다.
   */
  async findPublic({
    lang,
    limit,
    today,
    includeEnded,
    after,
    search,
  }: {
    lang: Lang;
    limit: number;
    today: string;
    includeEnded: boolean;
    after: EventCursor | null;
    search: string | null;
  }) {
    // 두 값은 events.cursor.ts의 rank, distance와 같아야 합니다.
    const rank = ({ startDate, endDate }: EventFields, fns: QueryFunctions) =>
      fns.raw`case
        when ${startDate} > ${today}::date then 1
        when coalesce(${endDate}, ${startDate}) >= ${today}::date then 0
        else 2
      end`.returns("pg/int4@1");
    const distance = ({ startDate }: EventFields, fns: QueryFunctions) =>
      fns.raw`abs(${startDate} - ${today}::date)`.returns("pg/int4@1");

    let events = this.prisma.db.orm.public.Event.where({ isPublic: true });
    if (!includeEnded) {
      events = events.where((event, { fns }) =>
        fns.raw`${rank(event, fns)} < 2`.returns("pg/bool@1"),
      );
    }
    if (after) {
      events = events.where((event, { fns }) =>
        fns.raw`(${rank(event, fns)}, ${distance(event, fns)}, ${event.id})
          > (${after.rank}::int, ${after.distance}::int, ${after.id}::uuid)`.returns(
          "pg/bool@1",
        ),
      );
    }
    events = events.where((event, { fns }) => {
      // 제목과 검색어 양쪽에서 공백을 빼고 소문자로 바꿔 비교합니다.
      const matches = (title: typeof event.title) =>
        fns.raw`strpos(
          lower(regexp_replace(${title}, '[[:space:]]+', '', 'g')),
          lower(regexp_replace(${search ?? ""}, '[[:space:]]+', '', 'g'))
        ) > 0`.returns("pg/bool@1");

      return lang === Lang.KO
        ? matches(event.title)
        : event.translations.some((translation) =>
            and(translation.language.eq("en"), matches(translation.title)),
          );
    });

    const rows = await events
      .select(
        "id",
        "title",
        "address",
        "thumbnailUrl",
        "imageLicense",
        "startDate",
        "endDate",
      )
      .include("translations", (translations) =>
        translations.where({ language: "en" }).select("title", "address"),
      )
      .orderBy([
        (event, { fns }) => rank(event, fns).asc(),
        (event, { fns }) => distance(event, fns).asc(),
        (event) => event.id.asc(),
      ])
      .limit(limit)
      .all();

    return rows.map(({ translations, ...event }) =>
      lang === Lang.KO ? event : { ...event, ...translations[0]! },
    );
  }

  /** 공개된 행사 하나를 이미지와 함께 가져옵니다. 영어면 번역이 있을 때만 가져옵니다. */
  async findPublicOne(id: string, lang: Lang) {
    const row = await this.prisma.db.orm.public.Event.where({
      id,
      isPublic: true,
    })
      .select(
        "id",
        "title",
        "address",
        "thumbnailUrl",
        "imageLicense",
        "startDate",
        "endDate",
        "overview",
        "addressDetail",
        "latitude",
        "longitude",
        "imageUrl",
        "venue",
        "hours",
        "fee",
        "program",
        "ageLimit",
        "duration",
        "phone",
        "homepage",
      )
      .include("translations", (translations) =>
        translations
          .where({ language: "en" })
          .select("title", "address", "overview"),
      )
      .include("images", (images) =>
        images
          .select("url", "thumbnailUrl", "license")
          .orderBy((image) => image.position.asc()),
      )
      .first();
    if (!row) return null;

    const { translations, ...event } = row;
    if (lang === Lang.KO) return event;
    const [translation] = translations;
    if (!translation) return null;
    return {
      ...event,
      ...translation,
      // 번역 테이블에 아직 없는 칸입니다. 영어 화면에 국문이 섞이지 않게 비웁니다. (임시)
      addressDetail: null,
      venue: null,
      hours: null,
      fee: null,
      program: null,
      ageLimit: null,
      duration: null,
    };
  }
}
