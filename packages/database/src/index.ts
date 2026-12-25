import type {
  ModelAccessor,
  OrmFunctions,
} from "@prisma/orm-postgres/orm-client";
import postgres, { type PostgresClient } from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./prisma/contract.js";
import contractJson from "./prisma/contract.json" with { type: "json" };

export { and } from "@prisma/orm-postgres/orm-client";

const contract = contractFromJson<Contract>(contractJson);

export type Database = PostgresClient<Contract>;

/** 여러 조건과 정렬에서 함께 쓰는 식을 함수로 뺄 때 쓰는 타입입니다. */
export type EventFields = ModelAccessor<Contract, "Event", "public">;
export type QueryFunctions = OrmFunctions<Contract>;

/** DB 연결을 만듭니다. 실제 접속은 첫 조회 때 이루어지고, 앱이 꺼질 때 close()로 닫아야 합니다. */
export function createDatabase(url: string): Database {
  return postgres({ contract, url });
}
