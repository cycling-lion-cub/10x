# 0002. Prisma 8 RC 채택과 버전 조합 고정

## 상태

제안 (팀 확인 필요) · 2026-12-21

- Prisma 8 사용은 팀 합의입니다.
- 이 문서가 정하는 RC 버전 고정 방식과 운영 규칙은 제안입니다.

## 맥락

- 팀은 DB 도구로 Prisma 8의 최신 버전을 쓰기로 했습니다. Prisma 8 패키지에는 에이전트용 마크다운 문서가 들어 있어, 에이전트가 설치된 버전 기준으로 작업할 수 있습니다.
- 2026-12-21 조사 기준으로 Prisma 8은 정식 출시 전이고, 릴리스 후보(RC)만 있습니다.
  - CLI(`prisma`)와 DB 패키지(`@prisma/orm-postgres`)의 RC 번호가 서로 다릅니다. 예: CLI rc.45가 DB 패키지 rc.29를 요구합니다.
  - Prisma 공식 문서는 RC 사이의 호환을 보장하지 않습니다.
- 안정판인 Prisma 7(7.10.x)에는 에이전트용 문서가 없습니다.
- NestJS 공식 Prisma 안내는 Prisma 7 기준입니다. Prisma 8용 NestJS 안내는 Prisma 쪽에 따로 있습니다.
- Prisma 8은 Prisma 7과 사용법이 다릅니다. 스키마 파일 이름(`contract.prisma`), 타입 생성·마이그레이션 명령, ESM 전용, Node 22.18 이상 요구가 다릅니다.

## 결정

- 설치 시점의 최신 RC 중 **서로 맞는 조합(CLI, DB 패키지, 함께 요구하는 패키지)을 정확한 버전으로 함께 고정**합니다.
  - `package.json`에 `^` 없이 적습니다.
  - 실제 버전 조합은 설치할 때 확정하고 이 문서에 기록합니다.
- 버전은 팀이 함께 올립니다. 올릴 때는 Prisma가 제공하는 RC 업그레이드 안내를 따릅니다.
- 마이그레이션은 `packages/database`에서만 실행합니다. server와 cron은 실행하지 않습니다.
- `prisma skills sync`로 에이전트용 문서를 레포에 복사해 커밋합니다. 업그레이드 도중에는 sync하지 않습니다.
- Node 22.18 이상, ESM 모듈 방식을 사용합니다.
- 골격 작업 첫 단계에서 NestJS와 Prisma 8 연결을 먼저 확인합니다.

## 고정한 버전

2026-12-22 설치 기준입니다. 이때의 최신 RC입니다.

- CLI: `prisma` 8.0.0-rc.45
- DB 패키지: `@prisma/orm-postgres`, `@prisma/orm-framework`, `@prisma/orm-toolchain`, `@prisma/orm-family-sql`, `@prisma/orm-target-postgres` 모두 8.0.0-rc.29 (CLI rc.45가 요구하는 버전)
- 함께 요구하는 패키지: `pg` 8.23.1, `temporal-polyfill` 1.0.9

## 결과

### 얻는 것

- 에이전트가 설치된 버전과 맞는 Prisma 문서를 보고 작업합니다.
- 팀원 4명이 모두 같은 버전을 씁니다.
- 정식 출시 뒤 Prisma 8로 옮기는 수고가 없습니다.

### 감수하는 것

- RC라서 버전을 올릴 때 코드가 깨질 수 있습니다.
- NestJS 공식 안내(Prisma 7 기준)를 그대로 따를 수 없고, Prisma 쪽 안내를 봐야 합니다.
- 인터넷의 Prisma 자료 대부분이 7 이하 기준이라, 에이전트가 옛 방식으로 작성할 위험이 있습니다. 레포에 복사한 Prisma 문서를 기준으로 작업하게 합니다.

### 버린 선택지

- **Prisma 7.10.x 안정판**: 안정적이고 NestJS 공식 안내와 맞지만, 에이전트용 문서가 없습니다.
- **버전 범위 지정(`^`)**: 팀원마다 다른 RC가 설치될 수 있습니다.

## 참고

- Prisma 릴리스 상태: https://www.prisma.io/docs/orm/release-status
- Prisma skills 명령: https://www.prisma.io/docs/cli/skills
- Prisma 8 + NestJS: https://www.prisma.io/docs/guides/v8/frameworks/nestjs
- NestJS Prisma 안내 (Prisma 7 기준): https://docs.nestjs.com/recipes/prisma
- [ARCHITECTURE](../ARCHITECTURE.md)
