import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IngestionJobRepository } from '../../domain/ingestion/ingestion-job.repository';
import { IngestionJob, IngestionStatus } from '../../domain/ingestion/ingestion-job.entity';

@Injectable()
export class IngestionPrismaRepository implements IngestionJobRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(job: IngestionJob): Promise<IngestionJob> {
    const saved = await this.prisma.ingestionJob.create({
      data: {
        filename: job.filename,
        status: job.status as any,
        totalRows: job.totalRows,
        processedRows: job.processedRows,
        startedAt: job.startedAt,
        finishedAt: job.finishedAt,
        errorMessage: job.errorMessage,
      },
    });

    return this.mapToDomain(saved);
  }

  async findById(id: string): Promise<IngestionJob | null> {
    const job = await this.prisma.ingestionJob.findUnique({
      where: { id },
    });

    return job ? this.mapToDomain(job) : null;
  }

  async findAll(): Promise<IngestionJob[]> {
    const jobs = await this.prisma.ingestionJob.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return jobs.map((job) => this.mapToDomain(job));
  }

  async update(job: IngestionJob): Promise<IngestionJob> {
    const updated = await this.prisma.ingestionJob.update({
      where: { id: job.id },
      data: {
        status: job.status as any,
        totalRows: job.totalRows,
        processedRows: job.processedRows,
        startedAt: job.startedAt,
        finishedAt: job.finishedAt,
        errorMessage: job.errorMessage,
      },
    });

    return this.mapToDomain(updated);
  }

  private mapToDomain(prismaJob: any): IngestionJob {
    return new IngestionJob(
      prismaJob.id,
      prismaJob.filename,
      prismaJob.status as IngestionStatus,
      prismaJob.totalRows,
      prismaJob.processedRows,
      prismaJob.startedAt,
      prismaJob.finishedAt,
      prismaJob.errorMessage,
      prismaJob.createdAt,
      prismaJob.updatedAt,
    );
  }
}


