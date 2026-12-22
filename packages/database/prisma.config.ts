import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig as ormConfig } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

// 로컬에서는 레포 루트의 .env를 읽고, 배포 환경에서는 이미 들어 있는 환경변수를 씁니다.
const envFile = fileURLToPath(new URL("../../.env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

export default definePrismaConfig({
  orm: ormConfig({
    contract: "./src/prisma/contract.prisma",
    db: { connection: process.env.DATABASE_URL },
  }),
});
