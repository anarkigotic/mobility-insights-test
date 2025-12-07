import { Controller, Get, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { GetWeeklyAverageTripsUseCase } from '../../application/trips/use-cases/get-weekly-average.usecase';
import { GroupSimilarTripsUseCase } from '../../application/trips/use-cases/group-similar-trips.usecase';
import { WeeklyAverageQueryDto } from '../../application/trips/dto/weekly-average-query.dto';
import { WeeklyAverageResponseDto } from '../../application/trips/dto/weekly-average-response.dto';
import { SimilarTripsGroupResponseDto } from '../../application/trips/dto/similar-trips-group-response.dto';

@ApiTags('trips')
@Controller('trips')
export class TripsController {
  constructor(
    private readonly getWeeklyAverageUseCase: GetWeeklyAverageTripsUseCase,
    private readonly groupSimilarTripsUseCase: GroupSimilarTripsUseCase,
  ) {}

  @Get('weekly-average')
  @ApiOperation({
    summary: 'Get weekly average of trips',
    description:
      'Calculate the weekly average number of trips for a given bounding box and region. Trips are filtered by the bounding box coordinates and optionally by date range.',
  })
  @ApiResponse({
    status: 200,
    description: 'Weekly average trips calculated successfully',
    type: [WeeklyAverageResponseDto],
  })
  @ApiBadRequestResponse({
    description: 'Invalid query parameters',
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getWeeklyAverage(
    @Query() query: WeeklyAverageQueryDto,
  ): Promise<WeeklyAverageResponseDto[]> {
    const result = await this.getWeeklyAverageUseCase.execute({
      minLat: query.minLat,
      maxLat: query.maxLat,
      minLon: query.minLon,
      maxLon: query.maxLon,
      region: query.region,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
    });

    return result;
  }

  @Get('similar-groups')
  @ApiOperation({
    summary: 'Get groups of similar trips',
    description:
      'Retrieve groups of similar trips based on spatial bucketing. Similar trips share the same origin and destination buckets (rounded to 3 decimal places) and hour of day. Results are ordered by trip count (descending).',
  })
  @ApiQuery({
    name: 'region',
    required: false,
    description: 'Filter by region name (e.g., Prague, Turin, Hamburg)',
    example: 'Prague',
  })
  @ApiQuery({
    name: 'hourOfDay',
    required: false,
    description: 'Filter by hour of day (0-23)',
    example: 9,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Groups of similar trips retrieved successfully',
    type: [SimilarTripsGroupResponseDto],
  })
  async getSimilarGroups(
    @Query('region') region?: string,
    @Query('hourOfDay') hourOfDay?: string,
  ): Promise<SimilarTripsGroupResponseDto[]> {
    const hourOfDayNumber = hourOfDay ? parseInt(hourOfDay, 10) : undefined;
    return this.groupSimilarTripsUseCase.execute(region, hourOfDayNumber);
  }
}
