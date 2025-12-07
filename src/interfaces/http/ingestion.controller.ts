import {
  Controller,
  Post,
  Get,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBody,
  ApiParam,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { IngestCsvUseCase } from '../../application/ingestion/use-cases/ingest-csv.usecase';
import { GetIngestionStatusUseCase } from '../../application/ingestion/use-cases/get-ingestion-status.usecase';
import { IngestionStatusDto } from '../../application/ingestion/dto/ingestion-status.dto';

@ApiTags('ingestion')
@Controller('ingestion')
export class IngestionController {
  constructor(
    private readonly ingestCsvUseCase: IngestCsvUseCase,
    private readonly getIngestionStatusUseCase: GetIngestionStatusUseCase,
  ) {}

  @Post('start')
  @ApiOperation({
    summary: 'Upload CSV file to start ingestion',
    description:
      'Upload a CSV file containing trip data. The file will be processed asynchronously and progress can be tracked via WebSocket events or by checking the job status.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'CSV file with trips data',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Ingestion job created successfully',
    type: IngestionStatusDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid file or no file uploaded',
  })
  @UseInterceptors(FileInterceptor('file'))
  async startIngestion(@UploadedFile() file: Express.Multer.File): Promise<IngestionStatusDto> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (!file.mimetype.includes('csv') && !file.originalname.endsWith('.csv')) {
      throw new BadRequestException('File must be a CSV');
    }

    const job = await this.ingestCsvUseCase.execute(file.buffer, file.originalname);

    return this.mapToDto(job);
  }

  @Get('status/:jobId')
  @ApiOperation({
    summary: 'Get ingestion job status',
    description: 'Retrieve the current status of an ingestion job by its ID.',
  })
  @ApiParam({
    name: 'jobId',
    description: 'Unique identifier of the ingestion job',
    example: 'clx123abc456',
  })
  @ApiResponse({
    status: 200,
    description: 'Job status retrieved successfully',
    type: IngestionStatusDto,
  })
  @ApiNotFoundResponse({
    description: 'Job not found',
  })
  async getStatus(@Param('jobId') jobId: string): Promise<IngestionStatusDto> {
    const job = await this.getIngestionStatusUseCase.execute(jobId);
    if (!job) {
      throw new BadRequestException('Job not found');
    }
    return this.mapToDto(job);
  }

  @Get('jobs')
  @ApiOperation({
    summary: 'List all ingestion jobs',
    description: 'Retrieve a list of all ingestion jobs, ordered by creation date (newest first).',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all ingestion jobs',
    type: [IngestionStatusDto],
  })
  async getAllJobs(): Promise<IngestionStatusDto[]> {
    const jobs = await this.getIngestionStatusUseCase.getAll();
    return jobs.map((job) => this.mapToDto(job));
  }

  private mapToDto(job: any): IngestionStatusDto {
    return {
      id: job.id,
      filename: job.filename,
      status: job.status,
      totalRows: job.totalRows,
      processedRows: job.processedRows,
      startedAt: job.startedAt,
      finishedAt: job.finishedAt,
      errorMessage: job.errorMessage,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    };
  }
}
