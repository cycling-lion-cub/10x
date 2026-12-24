# apps/server

server(NestJS)에서 작업할 때만 해당하는 규칙입니다. 공통 규칙은 [루트 AGENTS.md](../../AGENTS.md)에 있습니다.

- GraphQL 타입이나 리졸버를 바꾸면 서버가 켜질 때(`pnpm dev`, `pnpm test`) `packages/graphql/schema.graphql`이 갱신됩니다. 직접 고치지 않고 함께 커밋합니다.
