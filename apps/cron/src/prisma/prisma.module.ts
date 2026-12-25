import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";

// @Global: 기능 모듈마다 imports에 적지 않아도 PrismaService를 주입받을 수 있습니다.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
