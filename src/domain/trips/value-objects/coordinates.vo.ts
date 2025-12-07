export class Coordinates {
  constructor(
    public readonly latitude: number,
    public readonly longitude: number,
  ) {
    this.validate();
  }

  private validate(): void {
    if (this.latitude < -90 || this.latitude > 90) {
      throw new Error('Latitude must be between -90 and 90');
    }
    if (this.longitude < -180 || this.longitude > 180) {
      throw new Error('Longitude must be between -180 and 180');
    }
  }

  /**
   * Bucketize coordinates to a specific precision
   * @param precision Number of decimal places (default: 3, ~111m resolution)
   */
  toBucket(precision: number = 3): number {
    return parseFloat(this.latitude.toFixed(precision));
  }

  toLonBucket(precision: number = 3): number {
    return parseFloat(this.longitude.toFixed(precision));
  }
}

