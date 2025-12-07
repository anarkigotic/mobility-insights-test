import { Trip } from './trip.entity';

export interface WeeklyAverageQuery {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
  region: string;
  startDate?: Date;
  endDate?: Date;
}

export interface WeeklyAverageResult {
  week: string;
  tripCount: number;
  averageTrips: number;
}

export interface SimilarTripsGroup {
  originLatBucket: number;
  originLonBucket: number;
  destinationLatBucket: number;
  destinationLonBucket: number;
  hourOfDay: number;
  tripCount: number;
}

export interface TripRepository {
  save(trip: Trip): Promise<Trip>;
  saveMany(trips: Trip[]): Promise<Trip[]>;
  getWeeklyAverage(query: WeeklyAverageQuery): Promise<WeeklyAverageResult[]>;
  getSimilarTripsGroups(
    region?: string,
    hourOfDay?: number,
  ): Promise<SimilarTripsGroup[]>;
}


