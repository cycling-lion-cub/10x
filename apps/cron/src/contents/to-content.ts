import type { TourApiContent } from "../tour-api/tour-api.service.js";

/**
 * 여행지와 행사에 모두 있는 칸을 우리 테이블에 맞춥니다. 내용은 바꾸지 않고 형식만 맞춥니다.
 * 우리 기준으로 분류하고 정리하는 일은 규칙을 정한 뒤 여기에 추가합니다.
 */
export function toContent(item: TourApiContent) {
  // TourAPI가 가끔 ID를 빈 값으로 줍니다. ID가 없으면 상세를 받을 수도, 다시 찾을 수도 없습니다.
  if (!item.contentid) throw new Error("TourAPI ID가 없습니다.");
  return {
    tourApiId: item.contentid,
    title: item.title,
    address: item.addr1 || null,
    addressDetail: item.addr2 || null,
    zipcode: item.zipcode || null,
    latitude: toCoordinate(item.mapy),
    longitude: toCoordinate(item.mapx),
    regionCode: item.lDongRegnCd || null,
    districtCode: item.lDongSignguCd || null,
    category1: item.lclsSystm1 || null,
    category2: item.lclsSystm2 || null,
    category3: item.lclsSystm3 || null,
    imageUrl: toHttps(item.firstimage),
    thumbnailUrl: toHttps(item.firstimage2),
    imageLicense: toImageLicense(item.cpyrhtDivCd),
    tourApiModifiedAt: toDateTime(item.modifiedtime),
  };
}

/** 20261225 → 2026-12-25 */
export function toDate(value: string): string {
  const date = value.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
  const parsed = new Date(date);
  // 20260230처럼 달력에 없는 날짜도 걸러 냅니다.
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`날짜 형식이 다릅니다: "${value}"`);
  }
  return date;
}

/** 20261225013000 → 한국 시각 2026-12-25 01:30:00 */
function toDateTime(value: string): Date {
  const time = value.slice(8).replace(/^(\d{2})(\d{2})(\d{2})$/, "$1:$2:$3");
  const dateTime = new Date(`${toDate(value.slice(0, 8))}T${time}+09:00`);
  if (Number.isNaN(dateTime.getTime())) {
    throw new Error(`시각 형식이 다릅니다: "${value}"`);
  }
  return dateTime;
}

/** 좌표가 없으면 ""나 "0"으로 옵니다. */
function toCoordinate(value: string): number | null {
  return Number(value) || null;
}

export function toHttps(url: string): string | null {
  return url.replace(/^http:/, "https:") || null;
}

export function toImageLicense(value: string): "Type1" | "Type3" | null {
  return value === "Type1" || value === "Type3" ? value : null;
}
