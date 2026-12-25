# 조회 API 계약

## 상태

제안 (팀 확인 필요) · 2026-12-21 작성, 2026-12-22 GraphQL 방식 변경 반영, 2026-12-25 행사의 `includeEnded`와 `status` 추가

## 목적

web이 여행지와 행사의 목록, 검색, 상세를 server에 어떻게 요청하고 어떤 모양으로 받는지 약속합니다.

## 범위

- 다루는 것: 여행지·행사 조회 쿼리, 언어 인자, 검색 규칙, 페이지네이션 방식, 응답 칸
- 다루지 않는 것
  - 테이블과 칸의 의미: [데이터 모델 계약](data-model.md)
  - 댓글 조회·작성: 댓글 기능 스펙
  - 로그인·회원 조회: 인증 계약
  - 기본 정렬, 한 번에 받는 개수, 지역 필터, 끝난 행사 처리: 목록 기능 스펙

## 약속 내용

- 정본 파일: `apps/server`의 GraphQL 타입·리졸버 코드 (골격 작업 때 작성). 이 문서의 스키마 조각은 예시입니다
- 생성 파일: `packages/graphql`의 스키마 파일. server 코드에서 자동 생성되며 직접 고치지 않습니다
- 방식: GraphQL 코드 우선 ([ADR 0001](../../adr/0001-graphql-code-first-apollo.md))

### 쿼리

여행지와 행사는 쿼리를 따로 둡니다.

- `places`: 여행지 목록 (검색 포함)
- `place`: 여행지 상세
- `events`: 행사 목록 (검색 포함)
- `event`: 행사 상세

### 언어 인자

- 모든 쿼리는 `lang` 인자를 받습니다. 허용 값은 `EN`, `KO`이고 기본값은 `EN`입니다
- `EN`이면 번역 테이블의 영어 값을, `KO`이면 본 테이블의 국문 원본을 응답합니다
- 일본어·중국어가 추가되면 허용 값만 늘립니다

### 검색

- 목록 쿼리의 `search` 인자로 검색합니다. 보고 있는 탭(여행지 또는 행사) 안에서만 검색합니다
- 검색 대상은 `lang`으로 고른 언어의 **제목**뿐입니다
- 대소문자와 띄어쓰기를 구분하지 않습니다. 검색어와 제목 양쪽에서 공백을 빼고 소문자로 바꾼 뒤 비교합니다
- 로마자 표기 자체가 다른 경우(예: Gyeongbokgung과 Kyungbokgung)는 1차 범위 밖입니다

### 끝난 행사

- `events`는 끝난 행사를 빼고 응답합니다. `includeEnded: true`를 보내면 끝난 행사도 뒤쪽에 함께 응답합니다
- `search`를 보내도 `includeEnded`는 저절로 켜지지 않습니다. 검색할 때 끝난 행사도 보여 주려면 web이 `includeEnded: true`를 함께 보냅니다
- 진행 상태는 server가 오늘(한국 날짜)을 기준으로 판정해 `status`로 응답합니다. 사용자 기기의 날짜가 한국과 달라도 모두에게 같은 상태가 보이게 하기 위해서입니다. 판정 규칙은 [목록·검색 스펙](../features/content-list.md)에 있습니다
- "더 보기"로 이어 받는 동안 한국 날짜가 바뀌면, 첫 요청의 날짜로 판정합니다. 항목이 겹치거나 빠지지 않게 하기 위해서입니다

### 페이지네이션

- 목록은 커서 방식("더 보기")으로 나눠 받습니다
- 요청: `first`(받을 개수), `after`(마지막으로 받은 항목의 커서)
- 응답: 항목 목록과 `pageInfo { hasNextPage, endCursor }`
- 정렬 값이 같은 항목은 내부 ID로 한 번 더 정렬해 순서가 항상 같게 합니다

### 응답 칸

- 목록 항목(카드): 내부 ID, 제목, 주소(기본), 대표 이미지 썸네일 주소와 공공누리 유형
  - 행사는 시작일, 종료일, 진행 상태(`status`)가 더해집니다. 날짜는 `2026-12-25` 형식의 한국 날짜이고, 종료일은 `null`일 수 있습니다
- 상세: 목록 항목의 칸에 아래가 더해집니다
  - 소개글, 주소(상세), 좌표(위도·경도)
  - 대표 이미지 원본 주소
  - 이미지 목록: 원본·썸네일 주소, 순서, 공공누리 유형
  - 이용 시간·요금 같은 상세 필드는 상세 기능 스펙에서 정한 뒤 추가합니다

### 예시 (스키마 조각)

```graphql
enum Lang { EN KO }
enum EventStatus { UPCOMING ONGOING ENDED }

type Query {
  places(lang: Lang = EN, search: String, first: Int, after: String): PlaceConnection!
  place(id: ID!, lang: Lang = EN): Place
  events(lang: Lang = EN, search: String, includeEnded: Boolean = false, first: Int, after: String): EventConnection!
  event(id: ID!, lang: Lang = EN): Event
}

type PlaceConnection {
  edges: [PlaceEdge!]!
  pageInfo: PageInfo!
}

type PlaceEdge {
  cursor: String!
  node: Place!
}

type PageInfo {
  hasNextPage: Boolean!
  endCursor: String
}
```

### 공통 규칙

- 공개 상태가 공개인 콘텐츠만 응답합니다
- 응답은 DB에 저장된 값만 씁니다. 요청 시점에 TourAPI를 호출하지 않습니다
- 없는 ID나 비공개 콘텐츠의 상세를 요청하면 `null`을 응답합니다
- 검색 결과가 없으면 빈 목록과 `hasNextPage: false`를 응답합니다
- TourAPI에 없던 값(좌표, 이미지, 소개글 등)은 `null`로 응답합니다
- 영어 번역이 아직 없는 콘텐츠(번역 실패, 첫 수집 중 등)는 `EN` 목록·상세에서 빼고, `KO`에서는 보여 줍니다. 번역이 저장되면 `EN`에도 나타납니다
- 원본이 바뀌었는데 다시 번역하는 데 실패하면, 이전 영어 번역을 그대로 보여 줍니다. 다시 번역이 저장되면 그때 바뀝니다. 날짜 같은 본 테이블 칸은 항상 최신 값입니다

## 검증 기준

- [ ] `lang`을 생략하면 영어로 응답한다
- [ ] `lang: KO`이면 국문 원본 제목으로 응답한다
- [ ] "gyeongbok gung"과 "Gyeongbokgung"으로 검색한 결과가 같다
- [ ] 여행지 탭에서 검색하면 행사가 결과에 섞이지 않는다
- [ ] "더 보기"를 누르는 사이 새 콘텐츠가 저장되어도 항목이 겹치거나 빠지지 않는다
- [ ] 비공개로 바뀐 콘텐츠는 목록과 상세 어디에도 나오지 않는다
- [ ] 이미지가 없는 콘텐츠도 오류 없이 `null`로 응답한다
- [ ] `includeEnded`를 생략하면 끝난 행사가 없고, `true`이면 다른 행사 뒤에 나온다
- [ ] `status`는 server가 있는 곳의 시간대와 상관없이 한국 날짜로 판정된다
- [ ] 영어 번역이 없는 콘텐츠는 `EN` 목록에 없고 `KO` 목록에는 있다

## 미정 사항

- 기본 정렬, 한 번에 받는 개수, 지역 필터, 끝난 행사 처리: 목록 기능 스펙에서 정합니다
- 오류 응답 형식(서버 오류, 잘못된 인자 등): 골격 작업 때 공통 오류 처리와 함께 정합니다
- 영어 주소 표기: TourAPI 국문 주소를 번역할지, 로마자로 변환할지

## 영향받는 문서

- [데이터 모델 계약](data-model.md)
- 여행지·행사 목록, 상세, 검색 기능 스펙 (작성 예정)
- [PRD](../../PRD.md) 4장 검색
