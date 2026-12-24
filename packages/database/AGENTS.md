# packages/database

DB 스키마(Prisma 8)를 바꿀 때만 해당하는 규칙입니다. 공통 규칙은 [루트 AGENTS.md](../../AGENTS.md)에 있습니다.

DB 스키마를 바꿀 때는 이 폴더에서 아래 순서로 실행하고, 생성된 파일을 함께 커밋합니다.

1. `src/prisma/contract.prisma` 수정
2. `pnpm contract:emit` (타입 생성)
3. `pnpm migration:plan --name 바꾼_내용` (마이그레이션 파일 생성. 이름은 영문)
4. `pnpm db:migrate` (DB에 적용)
