import { toContent } from "../contents/to-content.js";
import type {
  PlaceType,
  TourApiContent,
} from "../tour-api/tour-api.service.js";

/** TourAPI의 관광지와 문화시설을 우리 여행지 테이블의 칸에 맞춥니다. */
export function toPlace(item: TourApiContent, type: PlaceType) {
  return { ...toContent(item), type };
}

export type CollectedPlace = ReturnType<typeof toPlace>;
