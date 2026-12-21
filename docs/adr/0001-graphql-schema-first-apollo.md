# 0001. GraphQL 스키마 우선 + Apollo + 스키마 공용 패키지

## 상태

제안 (팀 확인 필요) · 2026-12-21

- GraphQL과 GraphQL Codegen 사용은 팀 합의입니다.
- 이 문서가 정하는 스키마 작성 방식, 서버 라이브러리, 스키마 위치는 제안입니다.

## 맥락

- 팀은 API 방식으로 GraphQL을, FE 타입 생성 도구로 GraphQL Codegen을 쓰기로 했습니다.
- 팀원 모두 프론트와 백엔드를 함께 다루는 초급 개발자이고, GraphQL은 처음 사용합니다.
- 코드는 주로 에이전트가 작성하므로, 사람이 리뷰할 기준이 코드 밖에 하나 있어야 합니다.
- NestJS는 GraphQL 스키마를 만드는 방식으로 코드 우선과 스키마 우선을 모두 지원하며, 공식 문서는 어느 쪽도 권장하지 않습니다.
- NestJS가 지원하는 GraphQL 서버 라이브러리는 Apollo와 Mercurius입니다.

## 결정

- **스키마 우선**으로 작성합니다. `.graphql` 스키마 파일을 먼저 작성하고 팀이 합의한 뒤 구현합니다.
- 스키마 파일은 **`packages/graphql`** 공용 패키지에 모읍니다.
  - server는 이 파일로 리졸버 타입을 만듭니다.
  - web은 GraphQL Codegen으로 같은 파일에서 FE 타입을 만듭니다.
- GraphQL 서버 라이브러리는 **Apollo**(`@nestjs/apollo`)를 사용합니다.

## 결과

### 얻는 것

- API 모양을 먼저 합의하고 만들 수 있습니다. FE와 BE가 같은 파일을 기준으로 작업합니다.
- 기능이 바뀌면 스키마 파일의 변경만 리뷰해도 API가 어떻게 바뀌었는지 알 수 있습니다.
- 스키마가 server 폴더 밖에 있어서 web이 server 폴더 구조에 묶이지 않고, Docker 빌드에서 스키마 파일이 빠질 위험이 줄어듭니다.
- Apollo는 NestJS 공식 문서의 기본 예시이고 자료가 가장 많습니다.

### 감수하는 것

- GraphQL 문법으로 스키마를 직접 작성해야 합니다.
- 스키마와 리졸버 구현이 어긋날 수 있으므로, 생성된 타입으로 빌드 시점에 확인해야 합니다.
- server의 타입 생성과 web의 GraphQL Codegen이 서로 다른 도구일 수 있습니다. 하나로 통일할지는 골격 작업 때 정합니다.

### 버린 선택지

- **코드 우선**: TypeScript 코드에서 스키마를 자동으로 만들어 어긋날 일이 적지만, API 모양을 구현보다 먼저 합의하기 어렵습니다.
- **모듈마다 `.graphql` 파일 두기**: web이 server 폴더를 직접 읽어야 하고, 빌드 결과물에 파일 복사 설정이 따로 필요합니다.
- **Mercurius**: Fastify 전용이고, 쿠키 로그인에 필요한 CSRF 방지가 기본으로 꺼져 있습니다.

## 참고

- NestJS GraphQL: https://docs.nestjs.com/graphql/quick-start
- GraphQL Codegen 스키마 설정: https://the-guild.dev/graphql/codegen/docs/config-reference/schema-field
- [ARCHITECTURE](../ARCHITECTURE.md)
