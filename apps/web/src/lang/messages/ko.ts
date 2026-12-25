import type { Messages } from "./en";

/** 한국어 화면 문구입니다. */
export const ko: Messages = {
  tabs: {
    label: "주 메뉴",
    recommended: "추천",
    places: "여행지",
    events: "행사",
    companions: "동행",
  },
  language: "언어",
  comingSoon: "곧 제공될 예정입니다.",
  search: "검색",
  loadMore: "더 보기",
  loadingMore: "불러오는 중",
  tryAgain: "다시 시도",
  places: {
    searchLabel: "여행지 이름으로 검색",
    searchPlaceholder: "여행지 이름으로 검색",
    loading: "여행지 정보를 불러오는 중입니다.",
    loadError: "여행지 정보를 불러오지 못했습니다.",
    loadMoreError: "여행지 정보를 더 불러오지 못했습니다.",
    noResults: () => "검색어에 맞는 여행지 정보가 없습니다.",
    empty: "아직 여행지 정보가 없습니다.",
    showAll: "전체 여행지 정보 보기",
  },
  events: {
    searchLabel: "행사 이름으로 검색",
    searchPlaceholder: "행사 이름으로 검색",
    loading: "행사 정보를 불러오는 중입니다.",
    loadError: "행사 정보를 불러오지 못했습니다.",
    loadMoreError: "행사 정보를 더 불러오지 못했습니다.",
    noResults: () =>
      "검색어에 맞는 행사 정보가 없습니다. 종료된 행사까지 찾았습니다.",
    empty: "아직 행사 정보가 없습니다.",
    showAll: "전체 행사 정보 보기",
  },
  noCurrentEvents: "진행 중이거나 예정된 행사 목록이 없습니다.",
  showEndedEvents: "끝난 행사 보기",
  eventStatus: { ONGOING: "진행 중", UPCOMING: "예정", ENDED: "종료" },
};
