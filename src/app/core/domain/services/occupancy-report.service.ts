import { Injectable } from '@angular/core';
import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { Space } from '@core/domain/entities/space.entity';
import { TimeRange } from '@core/domain/value-objects/time-range.vo';

export interface OccupancyReport {
  readonly spaceId: string;
  readonly spaceName: string;
  readonly rangeStart: string;
  readonly rangeEnd: string;
  readonly totalReservations: number;
  readonly totalHoursBooked: number;
  readonly occupancyPercentage: number;
  readonly mostOccupiedSpace: { spaceId: string; spaceName: string; totalHours: number } | null;
}

/**
 * OccupancyReportService: domain service backing RF-05.
 * Computes occupancy metrics for a given space and date range, counting only
 * reservations that actually consumed capacity (Confirmed or Completed).
 */
@Injectable({ providedIn: 'root' })
export class OccupancyReportService {
  private readonly countableStatuses: readonly ReservationStatus[] = [
    ReservationStatus.Confirmed,
    ReservationStatus.Completed,
  ];

  generate(
    space: Space,
    allSpaces: readonly Space[],
    reservations: readonly Reservation[],
    rangeStart: string,
    rangeEnd: string,
  ): OccupancyReport {
    const inRange = reservations.filter(
      (r) => r.date >= rangeStart && r.date <= rangeEnd && this.countableStatuses.includes(r.status),
    );

    const forSpace = inRange.filter((r) => r.spaceId === space.id);
    const totalHoursBooked = this.sumHours(forSpace);
    const availableHoursInRange = this.availableHours(rangeStart, rangeEnd);
    const occupancyPercentage = availableHoursInRange > 0
      ? Math.min(100, Math.round((totalHoursBooked / availableHoursInRange) * 1000) / 10)
      : 0;

    const mostOccupiedSpace = this.findMostOccupiedSpace(allSpaces, inRange);

    return {
      spaceId: space.id,
      spaceName: space.name,
      rangeStart,
      rangeEnd,
      totalReservations: forSpace.length,
      totalHoursBooked,
      occupancyPercentage,
      mostOccupiedSpace,
    };
  }

  private sumHours(reservations: readonly Reservation[]): number {
    return reservations.reduce((sum, r) => sum + TimeRange.of(r.startTime, r.endTime).durationInHours, 0);
  }

  private availableHours(rangeStart: string, rangeEnd: string): number {
    const start = new Date(`${rangeStart}T00:00:00`);
    const end = new Date(`${rangeEnd}T00:00:00`);
    const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    const businessHoursPerDay = 12; // 08:00–20:00
    return days * businessHoursPerDay;
  }

  private findMostOccupiedSpace(
    spaces: readonly Space[],
    reservations: readonly Reservation[],
  ): OccupancyReport['mostOccupiedSpace'] {
    if (spaces.length <= 1) {
      return null;
    }

    const hoursBySpace = new Map<string, number>();
    for (const r of reservations) {
      const hours = TimeRange.of(r.startTime, r.endTime).durationInHours;
      hoursBySpace.set(r.spaceId, (hoursBySpace.get(r.spaceId) ?? 0) + hours);
    }

    let topSpaceId: string | null = null;
    let topHours = 0;
    for (const [spaceId, hours] of hoursBySpace) {
      if (hours > topHours) {
        topHours = hours;
        topSpaceId = spaceId;
      }
    }

    if (!topSpaceId) {
      return null;
    }

    const topSpace = spaces.find((s) => s.id === topSpaceId);
    return topSpace ? { spaceId: topSpace.id, spaceName: topSpace.name, totalHours: topHours } : null;
  }
}
