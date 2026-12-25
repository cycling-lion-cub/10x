import { Module } from "@nestjs/common";
import { EventsModule } from "./events/events.module.js";
import { GraphQLModule } from "./graphql/graphql.module.js";
import { HealthModule } from "./health/health.module.js";
import { PlacesModule } from "./places/places.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
  imports: [
    PrismaModule,
    GraphQLModule,
    HealthModule,
    PlacesModule,
    EventsModule,
  ],
})
export class AppModule {}
