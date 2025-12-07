import { Injectable, Inject } from '@nestjs/common';
import { IngestionJobRepository } from '../../../domain/ingestion/ingestion-job.repository';

@Injectable()
export class GetIngestionStatusUseCase {
  constructor(
    @Inject('IngestionJobRepository') private readonly ingestionJobRepository: IngestionJobRepository,
  ) {}

  async execute(jobId: string) {
    return this.ingestionJobRepository.findById(jobId);
  }

  async getAll() {
    return this.ingestionJobRepository.findAll();
  }
}


