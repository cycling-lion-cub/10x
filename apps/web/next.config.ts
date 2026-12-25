import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin";
import type { NextConfig } from "next";

// vanilla-extract의 Turbopack 지원은 아직 실험 단계라 package.json에서 --webpack으로 실행합니다.
const withVanillaExtract = createVanillaExtractPlugin();

const serverUrl = process.env.SERVER_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  // 브라우저가 보낸 /graphql 요청을 server로 전달합니다. 이유는 ADR 0003에 있습니다.
  rewrites: async () => [
    { source: "/graphql", destination: `${serverUrl}/graphql` },
  ],
  // 언어가 없는 주소는 영어 화면으로 보냅니다. 브라우저의 언어를 보고 추측하지 않습니다.
  // 이동 기록이 브라우저에 영구히 남지 않게 permanent를 끕니다.
  redirects: async () => [
    { source: "/", destination: "/en", permanent: false },
    {
      source: "/:page(places|events|companions)",
      destination: "/en/:page",
      permanent: false,
    },
    {
      source: "/events/:id",
      destination: "/en/events/:id",
      permanent: false,
    },
  ],
  // 이 폴더의 AGENTS.md는 직접 관리해서 자동 생성을 끕니다.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default withVanillaExtract(nextConfig);
