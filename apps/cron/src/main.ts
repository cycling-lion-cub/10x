import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { EventDetailsService } from "./events/event-details.service.js";
import { EventsService } from "./events/events.service.js";
import { PlacesService } from "./places/places.service.js";
import {
  TourApiCallLimitError,
  TourApiService,
} from "./tour-api/tour-api.service.js";

// 요청을 기다리는 서버가 아니라, 수집을 한 번 하고 꺼지는 프로그램입니다.
const logger = new Logger("cron");
const app = await NestFactory.createApplicationContext(AppModule);
try {
  await app.get(EventsService).collect();
  await app.get(PlacesService).collect("attraction");
  await app.get(PlacesService).collect("culture");
  await app.get(EventDetailsService).collectOverviews();
  await app.get(EventDetailsService).collectGuides();
  await app.get(EventDetailsService).collectImages();
} catch (error) {
  if (error instanceof TourApiCallLimitError) {
    logger.log(`${error.message} 남은 것은 다음 실행에서 이어 받습니다.`);
  } else {
    logger.error("수집에 실패했습니다.", error);
    process.exitCode = 1;
  }
} finally {
  logger.log(`TourAPI를 ${app.get(TourApiService).callCount}번 불렀습니다.`);
  await app.close();
}
