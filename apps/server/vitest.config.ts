import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    // 실제로 접속하지 않는 주소입니다. 서버를 켜는 데 값이 필요해서 넣습니다.
    env: { DATABASE_URL: "postgresql://test@localhost:1/test" },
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
