import { Injectable } from '@nestjs/common';
import { parse } from 'csv-parse';
import { Readable } from 'stream';
import { Coordinates } from '../../domain/trips/value-objects/coordinates.vo';
import { Trip } from '../../domain/trips/trip.entity';

export interface CsvRow {
  region: string;
  origin_coord: string;
  destination_coord: string;
  datetime: string;
  datasource: string;
  [key: string]: string;
}

@Injectable()
export class CsvParserService {
  /**
   * Parse POINT format: "POINT (lon lat)"
   * Example: "POINT (14.4973794438195 50.00136875782316)"
   */
  private parsePoint(
    pointString: string | undefined,
    fieldName: string,
  ): { lon: number; lat: number } {
    if (!pointString || typeof pointString !== 'string') {
      throw new Error(
        `Missing or invalid ${fieldName}. Expected POINT format but received: ${pointString}`,
      );
    }

    const match = pointString.match(/POINT\s*\(([\d.]+)\s+([\d.]+)\)/i);
    if (!match) {
      throw new Error(
        `Invalid POINT format in ${fieldName}: "${pointString}". Expected format: POINT (lon lat)`,
      );
    }
    return {
      lon: parseFloat(match[1]),
      lat: parseFloat(match[2]),
    };
  }

  /**
   * Validate CSV structure (headers and at least one data row)
   */
  private validateCsvStructure(rows: CsvRow[]): void {
    if (rows.length === 0) {
      throw new Error('CSV file is empty or contains no data rows');
    }

    // Check first row to ensure it has the expected structure
    const firstRow = rows[0];
    const requiredColumns = [
      'region',
      'origin_coord',
      'destination_coord',
      'datetime',
      'datasource',
    ];

    const missingColumns: string[] = [];
    for (const column of requiredColumns) {
      if (!(column in firstRow)) {
        missingColumns.push(column);
      }
    }

    if (missingColumns.length > 0) {
      throw new Error(
        `CSV file is missing required columns: ${missingColumns.join(', ')}. ` +
          `Available columns: ${Object.keys(firstRow).join(', ')}`,
      );
    }
  }

  /**
   * Parse CSV file and return array of Trip entities
   */
  async parseCsvFile(fileBuffer: Buffer): Promise<CsvRow[]> {
    return new Promise((resolve, reject) => {
      const rows: CsvRow[] = [];
      const parser = parse({
        columns: true,
        skip_empty_lines: true,
        trim: true,
        delimiter: '\t', // CSV uses tabs as delimiter
      });

      parser.on('readable', () => {
        let record;
        while ((record = parser.read()) !== null) {
          rows.push(record);
        }
      });

      parser.on('error', (error) => {
        reject(
          new Error(
            `Failed to parse CSV file: ${error.message}. Make sure the file uses tabs as delimiters.`,
          ),
        );
      });

      parser.on('end', () => {
        try {
          this.validateCsvStructure(rows);
          resolve(rows);
        } catch (error) {
          reject(error);
        }
      });

      Readable.from(fileBuffer).pipe(parser);
    });
  }

  /**
   * Validate that all required fields exist in CSV row
   */
  private validateCsvRow(row: CsvRow, rowIndex: number): void {
    const requiredFields = [
      'region',
      'origin_coord',
      'destination_coord',
      'datetime',
      'datasource',
    ];

    const missingFields: string[] = [];

    for (const field of requiredFields) {
      if (!row || row[field] === undefined || row[field] === null || row[field] === '') {
        missingFields.push(field);
      }
    }

    if (missingFields.length > 0) {
      throw new Error(
        `Row ${rowIndex + 1}: Missing required fields: ${missingFields.join(', ')}`,
      );
    }
  }

  /**
   * Convert CSV row to Trip entity
   */
  csvRowToTrip(row: CsvRow, rowIndex: number): Trip {
    // Validate required fields first
    this.validateCsvRow(row, rowIndex);

    const originPoint = this.parsePoint(row.origin_coord, 'origin_coord');
    const destinationPoint = this.parsePoint(
      row.destination_coord,
      'destination_coord',
    );

    const origin = new Coordinates(originPoint.lat, originPoint.lon);
    const destination = new Coordinates(
      destinationPoint.lat,
      destinationPoint.lon,
    );

    // Validate datetime format
    const startTime = new Date(row.datetime);
    if (isNaN(startTime.getTime())) {
      throw new Error(
        `Row ${rowIndex + 1}: Invalid datetime format: "${row.datetime}"`,
      );
    }

    // Validate region and datasource are not empty
    if (!row.region || row.region.trim() === '') {
      throw new Error(`Row ${rowIndex + 1}: Region cannot be empty`);
    }

    if (!row.datasource || row.datasource.trim() === '') {
      throw new Error(`Row ${rowIndex + 1}: Datasource cannot be empty`);
    }

    return Trip.create(
      origin,
      destination,
      startTime,
      row.region.trim(),
      row.datasource.trim(),
    );
  }

  /**
   * Parse CSV and convert to Trip entities
   */
  async parseCsvToTrips(fileBuffer: Buffer): Promise<Trip[]> {
    const rows = await this.parseCsvFile(fileBuffer);
    const trips: Trip[] = [];
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i++) {
      try {
        const trip = this.csvRowToTrip(rows[i], i);
        trips.push(trip);
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : `Unknown error processing row ${i + 1}`;
        errors.push(errorMessage);
      }
    }

    if (errors.length > 0) {
      const errorSummary = errors.join('; ');
      throw new Error(
        `Failed to parse ${errors.length} out of ${rows.length} rows. Errors: ${errorSummary}`,
      );
    }

    if (trips.length === 0) {
      throw new Error(
        'No valid trips could be parsed from the CSV file. Please check the file format.',
      );
    }

    return trips;
  }
}

