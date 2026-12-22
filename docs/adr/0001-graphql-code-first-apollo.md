# 0001. GraphQL 코드 우선 + Apollo + 스키마 공용 패키지

## 상태

제안 (팀 확인 필요) · 2026-12-21 작성, 2026-12-22 스키마 우선에서 코드 우선으로 변경

- GraphQL과 GraphQL Codegen 사용은 팀 합의입니다.
- 이 문서가 정하는 스키마 작성 방식, 서버 라이브러리, 스키마 위치는 제안입니다.

## 맥락

- 팀은 API 방식으로 GraphQL을, FE 타입 생성 도구로 GraphQL Codegen을 쓰기로 했습니다.
- 팀원 모두 프론트와 백엔드를 함께 다루는 초급 개발자이고, GraphQL은 처음 사용합니다.
- 코드는 주로 에이전트가 작성하므로, 사람이 리뷰할 기준이 코드 밖에 하나 있어야 합니다.
- 처음에는 API 모양을 먼저 합의하려고 스키마 우선을 제안했습니다. 이후 팀원 각자가 웹과 서버를 모두 만들어 보기로 해서, 구현 전에 스키마를 먼저 합의할 필요가 줄었습니다.
- NestJS는 GraphQL 스키마를 만드는 방식으로 코드 우선과 스키마 우선을 모두 지원하며, 공식 문서는 어느 쪽도 권장하지 않습니다.
- NestJS가 지원하는 GraphQL 서버 라이브러리는 Apollo와 Mercurius입니다.

## 결정

- **코드 우선**으로 작성합니다. server의 TypeScript 클래스와 데코레이터가 원본이고, NestJS가 이 코드로 스키마 파일을 자동 생성합니다.
- 생성된 스키마 파일은 **`packages/graphql`** 공용 패키지에 둡니다. 직접 고치지 않고, 레포에 커밋합니다.
  - web은 GraphQL Codegen으로 이 파일을 읽어 FE 타입을 만듭니다.
- GraphQL 서버 라이브러리는 **Apollo**(`@nestjs/apollo`)를 사용합니다.

## 결과

### 얻는 것

- server 코드 한 곳만 고치면 스키마가 따라 바뀌어, 스키마와 구현이 어긋날 일이 적습니다.
- NestJS CLI의 GraphQL 플러그인으로 반복되는 데코레이터를 줄일 수 있습니다.
- 생성된 스키마 파일을 커밋하므로, 기능이 바뀌면 이 파일의 변경만 리뷰해도 API가 어떻게 바뀌었는지 알 수 있습니다.
- 스키마가 server 폴더 밖에 있어서 web이 server 폴더 구조에 묶이지 않습니다.
- Apollo는 NestJS 공식 문서의 기본 예시이고 자료가 가장 많습니다.

### 감수하는 것

- server 코드를 먼저 작성해야 스키마가 생깁니다. API 모양을 미리 정할 때는 [조회 API 계약](../specs/contracts/query-api.md) 같은 계약 문서를 기준으로 합니다.
- server 코드를 고친 뒤 스키마 파일과 FE 타입을 다시 생성해야 합니다. 빠뜨리면 web이 이전 타입을 씁니다. 생성 명령과 확인 방법은 골격 작업 때 정합니다.
- 데코레이터가 많아 코드가 길어질 수 있습니다.

### 버린 선택지

- **스키마 우선**: API 모양을 먼저 합의하기 좋지만, 스키마 파일과 server 코드를 따로 고치며 맞춰야 합니다. 한 사람이 웹과 서버를 모두 만드는 지금은 이 장점이 작습니다.
- **생성된 스키마를 server 폴더에 두기**: web이 server 폴더를 직접 읽어야 합니다.
- **Mercurius**: Fastify 전용이고, 쿠키 로그인에 필요한 CSRF 방지가 기본으로 꺼져 있습니다.

## 참고

- NestJS GraphQL: https://docs.nestjs.com/graphql/quick-start
- GraphQL Codegen 스키마 설정: https://the-guild.dev/graphql/codegen/docs/config-reference/schema-field
- [ARCHITECTURE](../ARCHITECTURE.md)
