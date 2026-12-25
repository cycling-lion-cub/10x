# AGENTS.md

해당 문서는 이 레포에서 작업하는 모든 에이전트가 따라야 할 규칙을 다루고 있습니다.

## 현재 단계

골격을 만드는 단계입니다. 지금은 `apps/web`(Next.js, 위쪽 탭과 언어 토글, 여행지 목록·검색 화면 `/en/places`, 행사 목록·검색 화면 `/en/events`, 행사 상세 화면 `/en/events/<ID>`. 한국어 화면은 `/ko`로 시작함. 추천 화면은 제목만 있음), `apps/server`(NestJS, GraphQL), `apps/cron`(NestJS, 여행지와 행사의 목록, 행사 상세 수집), `packages/database`(Prisma 8, 여행지와 행사, 각각의 번역 테이블, 행사 이미지와 수집 상태 테이블), `packages/graphql`(자동 생성된 스키마)이 있습니다. API는 여행지와 행사의 목록·검색을 맡는 `places`, `events`와 행사 상세를 맡는 `event` 쿼리이고, 영어(기본)와 국문으로 응답합니다.
앱이나 패키지가 추가되면 이 항목과 실행 명령어를 갱신합니다.

## 실행 명령어

레포 루트에서 실행합니다.

- 설치: `pnpm install`
- 환경변수: `.env.example`을 `.env`로 복사한 뒤 값을 채웁니다
- 로컬 DB 켜기: `docker compose up -d --wait` (주소는 `localhost:5434`)
- 마이그레이션 적용: `pnpm db:migrate`
- TourAPI 수집: `pnpm collect` (여행지와 행사의 목록, 새로 생기거나 바뀐 행사의 상세를 받아 로컬 DB에 저장합니다. 실제 TourAPI를 부릅니다)
- 개발 서버: `pnpm dev` (web은 http://localhost:3000, server는 http://localhost:4000, 확인 주소는 `/health`, GraphQL 시험 화면은 `/graphql`)
- 빌드: `pnpm build` (타입 검사 포함)
- 타입 검사: `pnpm check-types`
- 테스트: `pnpm test` (로컬 DB가 켜져 있어야 합니다. 테스트 전용 DB `10x_test`와 `10x_cron_test`를 매번 새로 만듭니다)
- 린트: `pnpm lint`
- 포맷: `pnpm format` (검사만 할 때는 `pnpm format:check`)

## 폴더별 규칙

이 파일에는 레포 전체에 해당하는 규칙만 둡니다. 한 앱이나 패키지에만 해당하는 규칙은 그 폴더의 `AGENTS.md`에 적습니다.

- 폴더에서 작업하기 전에 그 폴더의 `AGENTS.md`를 먼저 읽습니다.
  - [apps/web](apps/web/AGENTS.md), [apps/server](apps/server/AGENTS.md), [apps/cron](apps/cron/AGENTS.md), [packages/database](packages/database/AGENTS.md)
- 같은 규칙을 루트와 폴더에 중복해서 적지 않습니다.
- 폴더에 `AGENTS.md`를 만들 때는 내용이 `@AGENTS.md` 한 줄인 `CLAUDE.md`도 함께 만듭니다. Claude Code는 루트에 `CLAUDE.md`가 있으면 하위 폴더의 `AGENTS.md`를 바로 읽지 않습니다.

## 작업 전에 읽을 문서

1. `docs/PRD.md`
2. `docs/ARCHITECTURE.md`
3. 작업할 스펙과 그 스펙이 참조하는 공통 계약 (`docs/specs/`)
4. 관련 ADR (`docs/adr/`)

## 문서 위치

- 기능 스펙: `docs/specs/features/`
- 공통 계약: `docs/specs/contracts/`
- 기술 결정: `docs/adr/`
- 문서 템플릿: `docs/templates/` (공통 계약은 `contract.md`, 기능 스펙은 `feature.md`)

## 작업 경계

### 항상 진행

- 스펙의 수용 기준에 맞춰 작업하고, 기준별 확인 결과를 보고합니다.
- 계약을 바꾸면 그 계약을 참조하는 스펙도 같은 PR에서 함께 수정합니다.
- 구현하면서 스펙에 없던 동작을 정하면, 같은 PR에서 이유와 함께 스펙에 적습니다. 임시로 정한 값은 임시라고 표시하고 "미정 사항"에도 남깁니다.
- 문서와 코드 동작이 다르면 고치기 전에 먼저 보고합니다.

### 반드시 묻기

- PRD, ADR, 공통 계약 수정
- 스펙에 없는 기능·필드 추가 (질문은 해당 스펙의 "미정 사항"에 남깁니다)
- 의존성 추가, 파일 삭제

### 절대 금지

- 비밀값, API 키, 개인정보를 문서·코드·커밋에 넣지 않습니다.
- 확정되지 않은 내용을 확정된 것처럼 작성하지 않습니다.

## 커밋과 PR 규칙

- 커밋 메시지는 `타입(스코프): 한국어 제목` 형식으로 작성합니다. 예: `feat(server): NestJS 서버 기본 구조 추가`
  - 타입: `feat`(새 기능), `fix`(버그 수정), `docs`(문서), `refactor`(동작이 같은 코드 정리), `test`(테스트), `chore`(설정·의존성)
  - 스코프: 바뀐 위치입니다(`web`, `server`, `cron`, `database`, `graphql`). 한 곳으로 특정할 수 없으면 생략합니다. 예: `chore: pnpm 워크스페이스 설정 추가`
- 브랜치 이름은 `타입/영문-이름` 형식이고, 이름은 소문자 두세 단어로 짧게 씁니다. 예: `feat/server-setup`
- `main`에 직접 올리지 않습니다. 모든 변경은 브랜치에서 PR로 올립니다.
- PR은 작게 유지합니다. 스펙 하나를 여러 PR로 나눌 수 있고, 각 PR은 따로 확인할 수 있어야 합니다.
- PR 제목은 커밋 메시지와 같은 형식으로, 본문은 [PR 템플릿](.github/pull_request_template.md)에 맞춰 작성합니다.
- PR을 만들 때 작성자를 담당자(Assignees)로 지정합니다. `gh pr create`에 `--assignee @me`를 붙입니다.
- PR은 squash로 병합합니다. PR 제목이 `main`에 남는 커밋 제목이 됩니다.
- 커밋과 PR 생성은 에이전트가 할 수 있습니다. 병합은 사람이 내용을 확인한 뒤 직접 합니다.

## 문서 작성 규칙

- 한국어 합니다체를 사용합니다. 답변은 반드시 한국어로 합니다.
- 문서 하나는 한 주제만 다루고, 필요한 내용만 작성합니다. 이 파일은 200줄을 넘기지 않습니다.
- 다른 문서의 내용을 복사하지 않고 링크합니다.
- 파일명은 최상위 문서만 대문자(README, AGENTS, PRD, ARCHITECTURE)로, 나머지는 소문자-하이픈 형태로 작성합니다.
