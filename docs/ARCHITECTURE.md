# ARCHITECTURE

해당 문서는 서비스의 큰 그림을 다룹니다. 시스템 구성, 레포 구조, 기술 스택, 주요 데이터 흐름, 배포 구조를 설명합니다.
무엇을 왜 만드는지는 [PRD](PRD.md)에서, 필드·API 입출력·세션 규칙 같은 세부는 공통 계약 문서(`docs/specs/contracts/`)에서 다룹니다.

## 결정 상태 표기

- **팀 합의**: 팀이 정한 내용입니다.
- **제안 (팀 확인 필요)**: 골격을 만들기 위해 먼저 정한 내용입니다. 팀이 확인하면 표기를 바꿉니다.
- **미정**: 아직 정하지 않았습니다.

## 1. 시스템 구성

```
사용자 ──▶ web (Next.js, Vercel) ──GraphQL──▶ server (NestJS) ──▶ PostgreSQL
                                                                    ▲
TourAPI ──▶ cron (매일 새벽 4시: 수집 → 영어 번역) ─────────────────┘

Google OAuth ──▶ server (자체 세션 발급) ──▶ 회원·댓글 권한
```

- **web**: 사용자가 보는 화면입니다. server에 GraphQL로 요청합니다.
- **server**: GraphQL API입니다. 조회, 로그인, 댓글을 처리합니다.
- **cron**: TourAPI 국문 데이터를 수집하고 영어로 번역해 DB에 저장합니다. server와 분리해 수집이 실패해도 조회는 계속됩니다.
- **PostgreSQL**: server와 cron이 같은 DB를 씁니다.

## 2. 기술 스택

### 팀 합의

- FE: Next.js, React, TypeScript
- FE 스타일링: vanilla-extract
- FE 서버 데이터 캐시: TanStack Query (React Query). server에서 받아 온 데이터를 브라우저에서 캐시합니다
- BE: Node.js, NestJS
- API: GraphQL, FE 타입은 GraphQL Codegen으로 생성
- DB: PostgreSQL, Prisma 8
- 개발 환경: Docker Compose
- FE 배포: Vercel 기본 URL (도메인 구매는 결과를 보고 결정)
- BE 배포: AWS ECS 컨테이너, 이중화
- 데이터: 1차는 TourAPI만 사용
- 로그인: Google만 사용
- 모노레포: pnpm workspace + Turborepo (강사님 추천 레퍼런스 velog 구조 참고)
  - pnpm workspace가 `apps/`·`packages/`를 하나의 레포로 묶고, Turborepo가 그 위에서 빌드·실행 순서를 관리합니다

### 제안 (팀 확인 필요)

- Node: 26 (LTS). 이전 팀 합의는 22.18 이상이었습니다
- pnpm: 12.30.1로 고정합니다
- TypeScript: web·server·cron 모두 6.0.3. NestJS CLI가 아직 7을 지원하지 않습니다
- FE 빌드·실행: Next.js 16을 Webpack으로 실행합니다(`--webpack`). 기본값인 Turbopack은 vanilla-extract가 아직 실험적으로만 지원합니다
- FE GraphQL 요청: `fetch`로 만든 공통 함수. 요청 하나를 보내고 받는 일이라 라이브러리를 더하지 않습니다
- BE 빌드·실행: NestJS CLI (`nest build`, `nest start`)
- 린트 Oxlint, 포맷 Prettier, 테스트 Vitest
- GraphQL 방식: 코드 우선. server의 TypeScript 클래스와 데코레이터가 원본입니다
  - NestJS가 이 코드로 스키마 파일을 자동 생성해 `packages/graphql`에 둡니다. 이 파일은 직접 고치지 않습니다
  - web은 생성된 스키마 파일을 Codegen으로 읽어 FE 타입을 만듭니다
- GraphQL 서버 라이브러리: Apollo (`@nestjs/apollo`)
- Prisma 8 (현재 RC만 출시됨)
  - 버전: 설치 시점의 최신 RC 중 서로 맞는 조합(CLI와 DB 패키지)을 정확한 버전으로 함께 고정합니다(`^` 없이). 올릴 때는 팀이 함께 올립니다. 정확한 조합은 ADR에 남깁니다
  - 모듈 방식: ESM
  - 마이그레이션: `packages/database`에서만 실행합니다
  - 에이전트 문서: `prisma skills sync`로 패키지에 포함된 Prisma 마크다운 문서를 복사해 커밋하고, 에이전트가 이를 기준으로 작업합니다
  - 골격 작업 첫 단계에서 NestJS와 Prisma 8 연결을 먼저 확인합니다

### 미정

- 번역 방식과 공급자 (외부 번역 API 또는 경량 번역 모델 직접 실행)
- 지도 공급자
- 로컬 DB 데이터 확보 방법 (각자 TourAPI 수집 또는 초기 데이터 공유)
- AWS에 비밀값을 넣는 방식
- TourAPI 이미지 주소가 `http`인 경우의 처리 (HTTPS 화면에서 막힐 수 있음)

## 3. 레포 구조 (제안)

```
10x/
├── apps/
│   ├── web/          # Next.js
│   ├── server/       # NestJS, GraphQL API
│   └── cron/         # NestJS, HTTP 없이 실행하는 정기 수집 앱
├── packages/
│   ├── database/     # Prisma 스키마 (server·cron이 함께 사용)
│   └── graphql/      # server가 자동 생성한 GraphQL 스키마 (web이 읽음)
└── docs/
```

- 디자인 토큰과 공용 UI 컴포넌트의 위치는 디자인 시스템 문서에서 정합니다.

## 4. BE 구조 (제안)

NestJS 공식 문서가 권장하는 **기능별 모듈** 구조를 따르고, 모듈 안은 **리졸버 → 서비스 → 레포지토리** 계층으로 나눕니다.

```
apps/server/src/
├── main.ts
├── app.module.ts
├── places/
│   ├── places.module.ts
│   ├── places.model.ts       # GraphQL 타입 정의
│   ├── places.resolver.ts    # 요청 받기
│   ├── places.service.ts     # 로직
│   └── places.repository.ts  # Prisma로 DB 접근
├── events/                   # 같은 모양
├── comments/                 # 같은 모양
├── auth/                     # Google 로그인·세션
└── prisma/                   # DB 연결 (모든 모듈이 공유)
```

- NestJS 기본 예시와의 차이는 레포지토리 계층 하나입니다. 서비스에는 로직만 남기고 DB 코드는 레포지토리로 분리합니다.
- 레이어드, 클린, 헥사고날, DDD 같은 구조는 NestJS 공식 가이드가 없습니다. 2차 MVP 이후 복잡도가 생기면 다시 검토합니다.
- cron의 번역은 "번역 요청" 인터페이스만 두고, 실제 구현(외부 API 또는 자체 모델)은 번역 방식이 정해지면 그 안에서만 교체합니다.

## 5. 주요 데이터 흐름

### 수집

1. 매일 새벽 4시(KST)에 AWS 예약 기능이 cron 컨테이너를 켭니다.
2. 바뀐 콘텐츠를 반영하고, 아직 받지 않은 상세를 하루 호출 한도 안에서 이어 받습니다.
3. 영어로 번역합니다.
4. 한 번 돌고 나면 컨테이너가 종료됩니다.

- 외부 API가 실패해도 이미 저장된 데이터로 조회를 유지합니다.
- 실행 순서, 호출 한도, 재시도, 이어 받기 규칙은 [데이터 수집 계약](specs/contracts/collection.md)에서 다룹니다.

### 조회

1. web이 GraphQL로 목록·검색·상세를 요청합니다.
2. server는 DB에 저장된 영문 데이터만 응답합니다. 요청 시점에 TourAPI를 호출하지 않습니다.

### 인증

1. 사용자가 Google로 로그인합니다.
2. server가 Google 인증을 확인한 뒤 자체 세션을 발급합니다.
3. 댓글 작성 같은 회원 기능은 이 세션으로 권한을 확인합니다.

- 로그인 유지 방식은 JWT가 아닌 **세션**입니다 (제안 (팀 확인 필요))
  - 세션은 DB에 저장하고, 브라우저에는 세션 번호만 쿠키로 줍니다
  - 로그아웃·탈퇴 시 DB의 세션을 지우면 즉시 로그인이 끊겨 보안 관리가 쉽습니다
  - server를 두 대로 이중화해도 같은 DB를 보므로 로그인이 유지됩니다
  - 사용자가 늘어 세션 조회 부하가 문제가 되면 그때 JWT나 Redis를 검토합니다

- web(Vercel)과 server(AWS)의 주소가 달라, 그대로 두면 Safari·Firefox가 로그인 쿠키를 막을 수 있습니다.
  - 1차: web(Next.js)이 `/graphql` 요청을 받아 server로 중계합니다. 브라우저는 vercel.app 하나와만 통신하므로 쿠키 문제가 생기지 않습니다 (제안 (팀 확인 필요))
  - 도메인을 구매하면 web과 server를 같은 도메인 아래 두는 방식으로 교체합니다
  - 세션 유지 기간, 쿠키 속성, CORS 같은 세부는 인증 계약 문서에서 다룹니다.

## 6. 배포 구조

- **web**: Vercel 기본 URL (팀 합의)
- **server**: Docker 이미지로 AWS ECS에 두 대를 띄워 이중화합니다 (팀 합의)
  - 어느 서버로 요청이 가도 로그인이 유지되도록 세션은 서버 메모리가 아닌 DB에 저장합니다 (5장 인증 참고)
- **cron**: Docker 이미지를 AWS ECS에서 예약 실행합니다. 매일 새벽 4시(KST)에 EventBridge Scheduler가 컨테이너를 켜고, 수집이 끝나면 종료합니다 (제안 (팀 확인 필요))
  - 한 번에 하나만 실행합니다. 두 개가 돌면 수집·번역이 두 번 실행되기 때문입니다 (팀 합의)

### 1차 MVP의 AWS 구성

- **ECS**: server 컨테이너 두 대와 cron 컨테이너를 실행합니다 (팀 합의)
- **EventBridge Scheduler**: 매일 새벽 4시(KST)에 cron 컨테이너를 켜는 예약입니다. 시간대는 `Asia/Seoul`로 지정합니다 (제안 (팀 확인 필요))
- **ECR**: 우리가 만든 Docker 이미지를 올려 두는 저장소입니다. ECS가 여기서 이미지를 가져옵니다 (ECS 배포에 필요)
- **로드 밸런서**: 두 server에 요청을 나눠 줍니다 (server 이중화에 필요)
- **RDS (PostgreSQL)**: server와 cron이 함께 쓰는 DB입니다 (제안 (팀 확인 필요))
- **S3**: 1차에는 쓰지 않습니다. 이미지를 직접 저장하거나 업로드 기능이 생기면 2차 이후 검토합니다

### 운영 방식 (팀 합의)

1. 골격을 만든 뒤 ECS와 DB를 켜고 AWS에 올려 정상 동작을 시연합니다.
2. 확인이 끝나면 유지 비용 때문에 AWS에서 내립니다.
3. 이후에는 각자 로컬에서 Docker Compose로 작업합니다.
4. 발표 기간에는 미리 AWS에 다시 올리고, 시연은 AWS를 통해 요청합니다.
5. 2차·3차 MVP가 끝날 때도 같은 방식으로 확인합니다.
6. 실제 서비스 오픈은 3차 MVP 이후로 예상합니다.

- 비밀값과 API 키는 서버 환경변수로만 관리합니다. 레포에는 값이 없는 `.env.example`만 둡니다.
