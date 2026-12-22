import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

const app = await NestFactory.create(AppModule);
// 컨테이너가 종료 신호를 받으면 DB 연결 등을 정리하고 꺼지게 합니다.
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? 4000);
