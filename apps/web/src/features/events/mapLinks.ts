/** 구글 지도에서 여는 주소입니다. 좌표가 없으면 주소로 찾습니다. */
export function googleMapUrl(
  address: string | null,
  latitude: number | null,
  longitude: number | null,
) {
  const query =
    latitude !== null && longitude !== null
      ? `${latitude},${longitude}`
      : address;
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** 네이버 지도에서 여는 주소입니다. 좌표로 여는 방법은 공식 문서에 없어서 주소로 찾습니다. */
export function naverMapUrl(address: string | null) {
  // "세종대로 1 (세종로)"의 괄호는 동 이름이라, 없어도 같은 곳을 찾습니다.
  const query = address?.replace(/\s*\([^)]*\)/g, "").trim();
  if (!query) return null;
  return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}
