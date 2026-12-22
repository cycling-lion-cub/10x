import { fileURLToPath } from "node:url";
import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { GraphQLModule as NestGraphQLModule } from "@nestjs/graphql";
import { formatError } from "./format-error.js";

const isProduction = process.env.NODE_ENV === "production";
const schemaFile = fileURLToPath(
  new URL("../../../../packages/graphql/schema.graphql", import.meta.url),
);

@Module({
  imports: [
    NestGraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      // 개발·테스트에서는 켜질 때마다 스키마 파일을 갱신하고, 배포 환경에서는 메모리에서만 만듭니다.
      autoSchemaFile: isProduction ? true : schemaFile,
      sortSchema: true,
      formatError,
      // 브라우저에서 /graphql을 열면 쿼리를 시험해 볼 수 있는 화면입니다.
      graphiql: !isProduction,
    }),
  ],
})
export class GraphQLModule {}
