import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SimilarTripsGroupResponseDto {
  @ApiProperty({
    description: 'Origin latitude bucket (rounded to 3 decimal places)',
    example: 50.001,
  })
  originLatBucket: number;

  @ApiProperty({
    description: 'Origin longitude bucket (rounded to 3 decimal places)',
    example: 14.497,
  })
  originLonBucket: number;

  @ApiProperty({
    description: 'Destination latitude bucket (rounded to 3 decimal places)',
    example: 50.041,
  })
  destinationLatBucket: number;

  @ApiProperty({
    description: 'Destination longitude bucket (rounded to 3 decimal places)',
    example: 14.431,
  })
  destinationLonBucket: number;

  @ApiProperty({
    description: 'Hour of day (0-23)',
    example: 9,
    minimum: 0,
    maximum: 23,
  })
  hourOfDay: number;

  @ApiProperty({
    description: 'Number of trips in this group',
    example: 15,
  })
  tripCount: number;
}
