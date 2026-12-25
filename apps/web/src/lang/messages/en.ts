/** 영어 화면 문구입니다. 여기에 문구를 추가하면 ko.ts에도 추가해야 타입 검사를 통과합니다. */
export const en = {
  tabs: {
    label: "Main",
    recommended: "Recommended",
    places: "Places",
    events: "Events",
    companions: "Companions",
  },
  language: "Language",
  comingSoon: "Coming soon",
  search: "Search",
  loadMore: "Load more",
  loadingMore: "Loading…",
  tryAgain: "Try again",
  places: {
    searchLabel: "Search places by name",
    searchPlaceholder: "Search places",
    loading: "Loading places…",
    loadError: "We couldn’t load the places.",
    loadMoreError: "We couldn’t load more places.",
    noResults: (search: string) => `No places match “${search}”.`,
    empty: "No places yet.",
    showAll: "Show all places",
  },
  events: {
    searchLabel: "Search events by name",
    searchPlaceholder: "Search events",
    loading: "Loading events…",
    loadError: "We couldn’t load the events.",
    loadMoreError: "We couldn’t load more events.",
    noResults: (search: string) =>
      `No events match “${search}”, including ended events.`,
    empty: "No events yet.",
    showAll: "Show all events",
  },
  noCurrentEvents: "No ongoing or upcoming events.",
  showEndedEvents: "Show ended events",
  eventStatus: { ONGOING: "Ongoing", UPCOMING: "Upcoming", ENDED: "Ended" },
};

export type Messages = typeof en;
