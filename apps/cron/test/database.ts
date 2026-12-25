import { execFileSync } from "node:child_process";
import pg from "pg";

const server = "postgresql://postgres@localhost:5434";
export const testDatabaseUrl = `${server}/10x_cron_test`;

/** 테스트를 시작하기 전에 테스트 전용 DB를 새로 만들고 마이그레이션을 적용합니다. 개발용 DB는 건드리지 않습니다. */
export async function setup() {
  const client = new pg.Client(`${server}/postgres`);
  try {
    await client.connect();
  } catch (cause) {
    throw new Error(
      "로컬 DB가 꺼져 있습니다. docker compose up -d --wait 로 켜 주세요.",
      { cause },
    );
  }
  // 숫자로 시작하는 이름은 SQL에서 큰따옴표로 감싸야 합니다.
  await client.query('DROP DATABASE IF EXISTS "10x_cron_test" WITH (FORCE)');
  await client.query('CREATE DATABASE "10x_cron_test"');
  await client.end();

  execFileSync(
    "pnpm",
    [
      "--filter",
      "@10x/database",
      "exec",
      "prisma",
      "db",
      "migrate",
      "--db",
      testDatabaseUrl,
    ],
    { stdio: "pipe" },
  );
}
