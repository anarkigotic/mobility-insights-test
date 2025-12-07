import { Injectable, Inject } from '@nestjs/common';
import { TripRepository } from '../../../domain/trips/trip.repository';

@Injectable()
export class GroupSimilarTripsUseCase {
  constructor(@Inject('TripRepository') private readonly tripRepository: TripRepository) {}

  async execute(region?: string, hourOfDay?: number) {
    return this.tripRepository.getSimilarTripsGroups(region, hourOfDay);
  }
}


