import { Module } from "@nestjs/common";
import { TourApiModule } from "../tour-api/tour-api.module.js";
import { PlacesRepository } from "./places.repository.js";
import { PlacesService } from "./places.service.js";

@Module({
  imports: [TourApiModule],
  providers: [PlacesService, PlacesRepository],
})
export class PlacesModule {}
