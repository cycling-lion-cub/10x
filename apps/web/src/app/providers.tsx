"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

// 기본값(세 번 재시도)이면 오류 안내가 7초 뒤에 나와서, 한 번만 다시 시도합니다.
const createQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

let browserQueryClient: QueryClient | undefined;

// 브라우저에서는 저장소 하나를 계속 쓰고, 서버에서는 사용자끼리 섞이지 않게 요청마다 새로 만듭니다.
function getQueryClient() {
  if (typeof window === "undefined") return createQueryClient();
  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
    </QueryClientProvider>
  );
}
