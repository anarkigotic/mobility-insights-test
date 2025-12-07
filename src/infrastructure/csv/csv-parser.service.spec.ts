import { Test, TestingModule } from '@nestjs/testing';
import { CsvParserService, CsvRow } from './csv-parser.service';

describe('CsvParserService', () => {
  let service: CsvParserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CsvParserService],
    }).compile();

    service = module.get<CsvParserService>(CsvParserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('parsePoint', () => {
    it('should parse POINT format correctly', () => {
      const pointString = 'POINT (14.4973794438195 50.00136875782316)';
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = (service as any).parsePoint(pointString, 'test_field');

      expect(result.lon).toBe(14.4973794438195);
      expect(result.lat).toBe(50.00136875782316);
    });

    it('should throw error for invalid POINT format', () => {
      const invalidPoint = 'INVALID (1 2)';
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(() => (service as any).parsePoint(invalidPoint, 'test_field')).toThrow();
    });

    it('should throw error for undefined point', () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(() => (service as any).parsePoint(undefined, 'test_field')).toThrow();
    });

    it('should throw error for null point', () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(() => (service as any).parsePoint(null, 'test_field')).toThrow();
    });
  });

  describe('csvRowToTrip', () => {
    it('should convert CSV row to Trip entity', () => {
      const row = {
        region: 'Prague',
        origin_coord: 'POINT (14.4973794438195 50.00136875782316)',
        destination_coord: 'POINT (14.43109483523328 50.04052930943246)',
        datetime: '2018-05-28 09:03:40',
        datasource: 'funny_car',
      };

      const trip = service.csvRowToTrip(row, 0);

      expect(trip.region).toBe('Prague');
      expect(trip.datasource).toBe('funny_car');
      expect(trip.origin.latitude).toBe(50.00136875782316);
      expect(trip.origin.longitude).toBe(14.4973794438195);
      expect(trip.hourOfDay).toBe(9);
    });

    it('should throw error for missing required fields', () => {
      const row: Partial<CsvRow> = {
        region: 'Prague',
        // Missing origin_coord, destination_coord, datetime, datasource
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(() => service.csvRowToTrip(row as any, 0)).toThrow();
    });

    it('should throw error for invalid datetime', () => {
      const row = {
        region: 'Prague',
        origin_coord: 'POINT (14.4973794438195 50.00136875782316)',
        destination_coord: 'POINT (14.43109483523328 50.04052930943246)',
        datetime: 'invalid-date',
        datasource: 'funny_car',
      };

      expect(() => service.csvRowToTrip(row, 0)).toThrow();
    });
  });
});
