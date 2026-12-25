import { Module } from "@nestjs/common";
import { TourApiModule } from "../tour-api/tour-api.module.js";
import { EventDetailsRepository } from "./event-details.repository.js";
import { EventDetailsService } from "./event-details.service.js";
import { EventsRepository } from "./events.repository.js";
import { EventsService } from "./events.service.js";

@Module({
  imports: [TourApiModule],
  providers: [
    EventsService,
    EventsRepository,
    EventDetailsService,
    EventDetailsRepository,
  ],
})
export class EventsModule {}
