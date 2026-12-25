import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";
import { testDatabaseUrl } from "./test/database.js";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    globalSetup: "test/database.ts",
    // 인증키는 가짜 값입니다. 테스트에서는 TourAPI를 부르지 않습니다.
    env: { DATABASE_URL: testDatabaseUrl, TOURAPI_SERVICE_KEY: "test-key" },
    // 테스트 파일들이 같은 DB를 쓰므로 하나씩 실행합니다.
    fileParallelism: false,
  },
  // Vitest의 기본 변환기 대신 SWC를 써서 NestJS가 읽는 데코레이터 정보를 만듭니다.
  plugins: [
    swc.vite({
      module: { type: "es6" },
      jsc: {
        parser: { syntax: "typescript", decorators: true },
        transform: { legacyDecorator: true, decoratorMetadata: true },
      },
    }),
  ],
});
