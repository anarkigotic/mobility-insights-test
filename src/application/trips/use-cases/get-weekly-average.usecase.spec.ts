import { Test, TestingModule } from '@nestjs/testing';
import { GetWeeklyAverageTripsUseCase } from './get-weekly-average.usecase';
import { TripRepository } from '../../../domain/trips/trip.repository';

describe('GetWeeklyAverageTripsUseCase', () => {
  let useCase: GetWeeklyAverageTripsUseCase;
  let repository: jest.Mocked<TripRepository>;

  beforeEach(async () => {
    const mockRepository = {
      getWeeklyAverage: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetWeeklyAverageTripsUseCase,
        {
          provide: 'TripRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetWeeklyAverageTripsUseCase>(
      GetWeeklyAverageTripsUseCase,
    );
    repository = module.get('TripRepository');
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should call repository with correct parameters', async () => {
    const query = {
      minLat: 50.0,
      maxLat: 50.1,
      minLon: 14.0,
      maxLon: 14.1,
      region: 'Prague',
    };

    repository.getWeeklyAverage.mockResolvedValue([
      {
        week: '2018-05-28',
        tripCount: 10,
        averageTrips: 10,
      },
    ]);

    await useCase.execute(query);

    expect(repository.getWeeklyAverage).toHaveBeenCalledWith(query);
  });
});


