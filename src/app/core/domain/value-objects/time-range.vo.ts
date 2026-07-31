/**
 * TimeRange is an immutable value object representing a [start, end) interval
 * within a single day, expressed as "HH:mm" strings.
 */
export class TimeRange {
  private constructor(
    readonly start: string,
    readonly end: string,
  ) {}

  static of(start: string, end: string): TimeRange {
    if (!TimeRange.isValidTime(start) || !TimeRange.isValidTime(end)) {
      throw new Error('TimeRange: start/end must be valid "HH:mm" values.');
    }
    return new TimeRange(start, end);
  }

  static isValidTime(value: string): boolean {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  }

  /** Converts "HH:mm" into total minutes since 00:00 for easy comparison. */
  private toMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  get startMinutes(): number {
    return this.toMinutes(this.start);
  }

  get endMinutes(): number {
    return this.toMinutes(this.end);
  }

  get durationInMinutes(): number {
    return this.endMinutes - this.startMinutes;
  }

  get durationInHours(): number {
    return this.durationInMinutes / 60;
  }

  isChronological(): boolean {
    return this.endMinutes > this.startMinutes;
  }

  /** True when this range shares at least one minute with `other` (half-open interval overlap). */
  overlaps(other: TimeRange): boolean {
    return this.startMinutes < other.endMinutes && other.startMinutes < this.endMinutes;
  }

  isWithin(bounds: TimeRange): boolean {
    return this.startMinutes >= bounds.startMinutes && this.endMinutes <= bounds.endMinutes;
  }
}
