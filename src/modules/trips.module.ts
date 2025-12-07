import { Module } from '@nestjs/common';
import { PrismaModule } from '../infrastructure/prisma/prisma.module';
import { TripsPrismaRepository } from '../infrastructure/trips/trips.prisma.repository';
import { TripRepository } from '../domain/trips/trip.repository';
import { GetWeeklyAverageTripsUseCase } from '../application/trips/use-cases/get-weekly-average.usecase';
import { GroupSimilarTripsUseCase } from '../application/trips/use-cases/group-similar-trips.usecase';
import { TripsController } from '../interfaces/http/trips.controller';

@Module({
  imports: [PrismaModule],
  controllers: [TripsController],
  providers: [
    {
      provide: 'TripRepository',
      useClass: TripsPrismaRepository,
    },
    GetWeeklyAverageTripsUseCase,
    GroupSimilarTripsUseCase,
  ],
})
export class TripsModule {}
