import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  TripRepository,
  WeeklyAverageQuery,
  WeeklyAverageResult,
  SimilarTripsGroup,
} from '../../domain/trips/trip.repository';
import { Trip } from '../../domain/trips/trip.entity';

@Injectable()
export class TripsPrismaRepository implements TripRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(trip: Trip): Promise<Trip> {
    const saved = await this.prisma.trip.create({
      data: {
        originLat: trip.origin.latitude,
        originLon: trip.origin.longitude,
        destinationLat: trip.destination.latitude,
        destinationLon: trip.destination.longitude,
        startTime: trip.startTime,
        region: trip.region,
        datasource: trip.datasource,
        originLatBucket: trip.originLatBucket,
        originLonBucket: trip.originLonBucket,
        destinationLatBucket: trip.destinationLatBucket,
        destinationLonBucket: trip.destinationLonBucket,
        hourOfDay: trip.hourOfDay,
      },
    });

    return this.mapToDomain(saved);
  }

  async saveMany(trips: Trip[]): Promise<Trip[]> {
    const batchSize = 5000;
    const savedTrips: Trip[] = [];

    for (let i = 0; i < trips.length; i += batchSize) {
      const batch = trips.slice(i, i + batchSize);
      const data = batch.map((trip) => ({
        originLat: trip.origin.latitude,
        originLon: trip.origin.longitude,
        destinationLat: trip.destination.latitude,
        destinationLon: trip.destination.longitude,
        startTime: trip.startTime,
        region: trip.region,
        datasource: trip.datasource,
        originLatBucket: trip.originLatBucket,
        originLonBucket: trip.originLonBucket,
        destinationLatBucket: trip.destinationLatBucket,
        destinationLonBucket: trip.destinationLonBucket,
        hourOfDay: trip.hourOfDay,
      }));

      const saved = await this.prisma.trip.createMany({
        data,
        skipDuplicates: true,
      });

      // Note: createMany doesn't return created records, so we map from input
      // In production, you might want to query back or use a different approach
      savedTrips.push(...batch);
    }

    return savedTrips;
  }

  async getWeeklyAverage(
    query: WeeklyAverageQuery,
  ): Promise<WeeklyAverageResult[]> {
    const whereClause: any = {
      region: query.region,
      originLat: {
        gte: query.minLat,
        lte: query.maxLat,
      },
      originLon: {
        gte: query.minLon,
        lte: query.maxLon,
      },
    };

    if (query.startDate || query.endDate) {
      whereClause.startTime = {};
      if (query.startDate) {
        whereClause.startTime.gte = query.startDate;
      }
      if (query.endDate) {
        whereClause.startTime.lte = query.endDate;
      }
    }

    // Use raw query for date_trunc to group by week
    let sql = Prisma.sql`
      SELECT 
        date_trunc('week', "startTime") as week,
        COUNT(*)::bigint as trip_count
      FROM "Trip"
      WHERE "region" = ${query.region}
        AND "originLat" >= ${query.minLat}
        AND "originLat" <= ${query.maxLat}
        AND "originLon" >= ${query.minLon}
        AND "originLon" <= ${query.maxLon}
    `;

    if (query.startDate) {
      sql = Prisma.sql`${sql} AND "startTime" >= ${query.startDate}`;
    }
    if (query.endDate) {
      sql = Prisma.sql`${sql} AND "startTime" <= ${query.endDate}`;
    }

    sql = Prisma.sql`${sql} GROUP BY date_trunc('week', "startTime") ORDER BY week ASC`;

    const results = await this.prisma.$queryRaw<
      Array<{ week: Date; trip_count: bigint }>
    >(sql);

    // Calculate average
    const totalWeeks = results.length || 1;
    const totalTrips = results.reduce(
      (sum, r) => sum + Number(r.trip_count),
      0,
    );
    const averageTrips = totalTrips / totalWeeks;

    return results.map((r) => ({
      week: r.week.toISOString().split('T')[0],
      tripCount: Number(r.trip_count),
      averageTrips,
    }));
  }

  async getSimilarTripsGroups(
    region?: string,
    hourOfDay?: number,
  ): Promise<SimilarTripsGroup[]> {
    const where: any = {};
    if (region) {
      where.region = region;
    }
    if (hourOfDay !== undefined) {
      where.hourOfDay = hourOfDay;
    }

    const results = await this.prisma.trip.groupBy({
      by: [
        'originLatBucket',
        'originLonBucket',
        'destinationLatBucket',
        'destinationLonBucket',
        'hourOfDay',
      ],
      where,
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    });

    return results.map((r) => ({
      originLatBucket: r.originLatBucket,
      originLonBucket: r.originLonBucket,
      destinationLatBucket: r.destinationLatBucket,
      destinationLonBucket: r.destinationLonBucket,
      hourOfDay: r.hourOfDay,
      tripCount: r._count.id,
    }));
  }

  private mapToDomain(prismaTrip: any): Trip {
    const { Coordinates } = require('../../domain/trips/value-objects/coordinates.vo');
    const origin = new Coordinates(prismaTrip.originLat, prismaTrip.originLon);
    const destination = new Coordinates(
      prismaTrip.destinationLat,
      prismaTrip.destinationLon,
    );

    return new Trip(
      prismaTrip.id,
      origin,
      destination,
      prismaTrip.startTime,
      prismaTrip.region,
      prismaTrip.datasource,
      prismaTrip.originLatBucket,
      prismaTrip.originLonBucket,
      prismaTrip.destinationLatBucket,
      prismaTrip.destinationLonBucket,
      prismaTrip.hourOfDay,
      prismaTrip.createdAt,
    );
  }
}

