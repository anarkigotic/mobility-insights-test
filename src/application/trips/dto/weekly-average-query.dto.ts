import { IsNumber, IsString, IsOptional, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WeeklyAverageQueryDto {
  @ApiProperty({
    description: 'Minimum latitude of the bounding box',
    example: 50.0,
    type: Number,
  })
  @IsNumber()
  @Type(() => Number)
  minLat: number;

  @ApiProperty({
    description: 'Maximum latitude of the bounding box',
    example: 50.1,
    type: Number,
  })
  @IsNumber()
  @Type(() => Number)
  maxLat: number;

  @ApiProperty({
    description: 'Minimum longitude of the bounding box',
    example: 14.0,
    type: Number,
  })
  @IsNumber()
  @Type(() => Number)
  minLon: number;

  @ApiProperty({
    description: 'Maximum longitude of the bounding box',
    example: 14.1,
    type: Number,
  })
  @IsNumber()
  @Type(() => Number)
  maxLon: number;

  @ApiProperty({
    description: 'Region name (e.g., Prague, Turin, Hamburg)',
    example: 'Prague',
  })
  @IsString()
  region: string;

  @ApiPropertyOptional({
    description: 'Start date for filtering trips (ISO format)',
    example: '2018-05-01T00:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for filtering trips (ISO format)',
    example: '2018-05-31T23:59:59Z',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
