import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin";
import type { NextConfig } from "next";

// vanilla-extract의 Turbopack 지원은 아직 실험 단계라 package.json에서 --webpack으로 실행합니다.
const withVanillaExtract = createVanillaExtractPlugin();

const nextConfig: NextConfig = {
  // 에이전트 규칙은 레포 루트의 AGENTS.md 하나로 관리해서 자동 생성을 끕니다.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default withVanillaExtract(nextConfig);
