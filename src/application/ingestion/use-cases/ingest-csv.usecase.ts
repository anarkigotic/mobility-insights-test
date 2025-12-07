import { Injectable, Inject } from '@nestjs/common';
import { IngestionJobRepository } from '../../../domain/ingestion/ingestion-job.repository';
import { IngestionJob } from '../../../domain/ingestion/ingestion-job.entity';
import { TripRepository } from '../../../domain/trips/trip.repository';
import { CsvParserService } from '../../../infrastructure/csv/csv-parser.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class IngestCsvUseCase {
  constructor(
    @Inject('IngestionJobRepository') private readonly ingestionJobRepository: IngestionJobRepository,
    @Inject('TripRepository') private readonly tripRepository: TripRepository,
    private readonly csvParser: CsvParserService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(fileBuffer: Buffer, filename: string): Promise<IngestionJob> {
    // Create ingestion job
    let job = IngestionJob.create(filename);
    job = await this.ingestionJobRepository.save(job);

    // Emit event for WebSocket
    this.eventEmitter.emit('ingestion.created', {
      jobId: job.id,
      status: job.status,
      filename: job.filename,
    });

    try {
      // Parse CSV
      const trips = await this.csvParser.parseCsvToTrips(fileBuffer);
      const totalRows = trips.length;

      // Update job with total rows and mark as running
      job = job.updateProgress(0, totalRows);
      job = job.markAsRunning();
      job = await this.ingestionJobRepository.update(job);

      this.eventEmitter.emit('ingestion.progress', {
        jobId: job.id,
        status: job.status,
        processedRows: job.processedRows,
        totalRows: job.totalRows,
        progress: totalRows > 0 ? (job.processedRows / totalRows) * 100 : 0,
      });

      // Save trips in batches
      const batchSize = 5000;
      for (let i = 0; i < trips.length; i += batchSize) {
        const batch = trips.slice(i, i + batchSize);
        await this.tripRepository.saveMany(batch);

        // Update progress
        const processedRows = Math.min(i + batchSize, trips.length);
        job = job.updateProgress(processedRows, totalRows);
        job = await this.ingestionJobRepository.update(job);

        // Emit progress event
        this.eventEmitter.emit('ingestion.progress', {
          jobId: job.id,
          status: job.status,
          processedRows: job.processedRows,
          totalRows: job.totalRows,
          progress: totalRows > 0 ? (job.processedRows / totalRows) * 100 : 0,
        });
      }

      // Mark as completed
      job = job.markAsCompleted();
      job = await this.ingestionJobRepository.update(job);

      this.eventEmitter.emit('ingestion.completed', {
        jobId: job.id,
        status: job.status,
        processedRows: job.processedRows,
        totalRows: job.totalRows,
      });

      return job;
    } catch (error) {
      // Mark as failed
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      job = job.markAsFailed(errorMessage);
      job = await this.ingestionJobRepository.update(job);

      this.eventEmitter.emit('ingestion.failed', {
        jobId: job.id,
        status: job.status,
        errorMessage: job.errorMessage,
      });

      throw error;
    }
  }
}


