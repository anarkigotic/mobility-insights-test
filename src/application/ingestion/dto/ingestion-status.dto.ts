import { ApiProperty } from '@nestjs/swagger';

export class IngestionStatusDto {
  @ApiProperty({
    description: 'Unique identifier of the ingestion job',
    example: 'clx123abc456',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the uploaded CSV file',
    example: 'trips.csv',
  })
  filename: string;

  @ApiProperty({
    description: 'Current status of the ingestion job',
    enum: ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED'],
    example: 'RUNNING',
  })
  status: string;

  @ApiProperty({
    description: 'Total number of rows in the CSV file',
    nullable: true,
    example: 1000,
  })
  totalRows: number | null;

  @ApiProperty({
    description: 'Number of rows processed so far',
    example: 500,
  })
  processedRows: number;

  @ApiProperty({
    description: 'Timestamp when ingestion started',
    nullable: true,
    example: '2024-01-15T10:30:00Z',
  })
  startedAt: Date | null;

  @ApiProperty({
    description: 'Timestamp when ingestion finished',
    nullable: true,
    example: '2024-01-15T10:35:00Z',
  })
  finishedAt: Date | null;

  @ApiProperty({
    description: 'Error message if ingestion failed',
    nullable: true,
    example: null,
  })
  errorMessage: string | null;

  @ApiProperty({
    description: 'Timestamp when the job was created',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the job was last updated',
    example: '2024-01-15T10:30:00Z',
  })
  updatedAt: Date;
}
