import { Injectable, Inject } from '@nestjs/common';
import { TripRepository, WeeklyAverageQuery } from '../../../domain/trips/trip.repository';

@Injectable()
export class GetWeeklyAverageTripsUseCase {
  constructor(@Inject('TripRepository') private readonly tripRepository: TripRepository) {}

  async execute(query: WeeklyAverageQuery) {
    return this.tripRepository.getWeeklyAverage(query);
  }
}


