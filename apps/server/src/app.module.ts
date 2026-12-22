import { Module } from "@nestjs/common";
import { GraphQLModule } from "./graphql/graphql.module.js";
import { HealthModule } from "./health/health.module.js";
import { PlacesModule } from "./places/places.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
  imports: [PrismaModule, GraphQLModule, HealthModule, PlacesModule],
})
export class AppModule {}
