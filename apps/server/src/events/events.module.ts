import { Module } from "@nestjs/common";
import { EventsRepository } from "./events.repository.js";
import { EventsResolver } from "./events.resolver.js";
import { EventsService } from "./events.service.js";

@Module({
  providers: [EventsResolver, EventsService, EventsRepository],
})
export class EventsModule {}
