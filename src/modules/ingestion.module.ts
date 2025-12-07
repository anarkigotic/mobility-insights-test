import { Module } from '@nestjs/common';
import { PrismaModule } from '../infrastructure/prisma/prisma.module';
import { IngestionPrismaRepository } from '../infrastructure/ingestion/ingestion.prisma.repository';
import { IngestionJobRepository } from '../domain/ingestion/ingestion-job.repository';
import { TripRepository } from '../domain/trips/trip.repository';
import { TripsPrismaRepository } from '../infrastructure/trips/trips.prisma.repository';
import { CsvParserService } from '../infrastructure/csv/csv-parser.service';
import { IngestCsvUseCase } from '../application/ingestion/use-cases/ingest-csv.usecase';
import { GetIngestionStatusUseCase } from '../application/ingestion/use-cases/get-ingestion-status.usecase';
import { IngestionController } from '../interfaces/http/ingestion.controller';

@Module({
  imports: [PrismaModule],
  controllers: [IngestionController],
  providers: [
    {
      provide: 'IngestionJobRepository',
      useClass: IngestionPrismaRepository,
    },
    {
      provide: 'TripRepository',
      useClass: TripsPrismaRepository,
    },
    CsvParserService,
    IngestCsvUseCase,
    GetIngestionStatusUseCase,
  ],
})
export class IngestionModule {}


