import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  // server가 만든 스키마와 web이 쓴 쿼리(.graphql)를 읽어 타입을 만듭니다.
  schema: "../../packages/graphql/schema.graphql",
  documents: "src/**/*.graphql",
  generates: {
    "src/graphql/generated/": {
      preset: "client",
      presetConfig: { fragmentMasking: false },
      config: { documentMode: "string", useTypeImports: true },
    },
  },
};

export default config;
