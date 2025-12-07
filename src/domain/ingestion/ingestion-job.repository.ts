import { IngestionJob } from './ingestion-job.entity';

export interface IngestionJobRepository {
  save(job: IngestionJob): Promise<IngestionJob>;
  findById(id: string): Promise<IngestionJob | null>;
  findAll(): Promise<IngestionJob[]>;
  update(job: IngestionJob): Promise<IngestionJob>;
}


