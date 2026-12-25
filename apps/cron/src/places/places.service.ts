import { Injectable, Logger } from "@nestjs/common";
import { collectPages, describeResult } from "../contents/collect-pages.js";
import {
  type PlaceType,
  TourApiService,
} from "../tour-api/tour-api.service.js";
import { PlacesRepository } from "./places.repository.js";
import { toPlace } from "./to-place.js";

const NAMES: Record<PlaceType, string> = {
  attraction: "관광지",
  culture: "문화시설",
};

@Injectable()
export class PlacesService {
  private readonly logger = new Logger(PlacesService.name);

  constructor(
    private readonly tourApi: TourApiService,
    private readonly placesRepository: PlacesRepository,
  ) {}

  /** 전국의 관광지나 문화시설 목록을 받아 저장합니다. */
  async collect(type: PlaceType) {
    const result = await collectPages({
      pages: this.tourApi.findPlaces(type),
      convert: (item) => toPlace(item, type),
      save: (places) => this.placesRepository.saveAll(places),
      logger: this.logger,
    });
    this.logger.log(`${NAMES[type]} ${describeResult(result)}`);
    return result;
  }
}
