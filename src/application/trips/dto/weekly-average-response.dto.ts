import { ApiProperty } from '@nestjs/swagger';

export class WeeklyAverageResponseDto {
  @ApiProperty({
    description: 'Week identifier (start date of the week)',
    example: '2018-05-28',
  })
  week: string;

  @ApiProperty({
    description: 'Total number of trips in the week',
    example: 10,
  })
  tripCount: number;

  @ApiProperty({
    description: 'Average number of trips per week',
    example: 10,
  })
  averageTrips: number;
}
