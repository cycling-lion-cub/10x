import { Module } from "@nestjs/common";
import { EventsModule } from "./events/events.module.js";
import { PlacesModule } from "./places/places.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
  imports: [PrismaModule, EventsModule, PlacesModule],
})
export class AppModule {}
