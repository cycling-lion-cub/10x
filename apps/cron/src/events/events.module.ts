import { Module } from "@nestjs/common";
import { TourApiModule } from "../tour-api/tour-api.module.js";
import { EventsRepository } from "./events.repository.js";
import { EventsService } from "./events.service.js";

@Module({
  imports: [TourApiModule],
  providers: [EventsService, EventsRepository],
})
export class EventsModule {}
