import { Injectable, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { NewReservationInput, Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { MOCK_RESERVATIONS } from '@core/mock-data/reservations.mock';
import { environment } from '@env/environment';
import { ReadThroughCache } from '../cache/read-through-cache';
import { SessionStorageService } from '../persistence/session-storage.service';
import { ReservationRepository } from './reservation.repository';

/** Generates non-sequential, non-guessable ids to avoid leaking record counts. */
function generateId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `res_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

const STORAGE_KEY = 'coworkspace:reservations';

/**
 * In-memory adapter for `ReservationRepository`, backed by `sessionStorage`.
 *
 * Reservations the user creates/cancels/completes are the only genuinely
 * *user-generated* state in this demo (spaces are static reference data),
 * so this is the one place persistence actually matters: on construction we
 * seed `this.reservations` from `sessionStorage` if present, and every
 * mutation re-persists the full list. A page refresh (F5) within the same
 * tab therefore keeps the user's changes instead of resetting back to the
 * seed data in `MOCK_RESERVATIONS` — while closing the tab clears it, which
 * is the right lifetime for mock/demo data.
 */
@Injectable()
export class InMemoryReservationRepository extends ReservationRepository {
  private readonly storage = inject(SessionStorageService);

  private reservations: Reservation[] = this.storage.get<Reservation[]>(STORAGE_KEY) ?? [...MOCK_RESERVATIONS];

  private readonly cache = new ReadThroughCache<Reservation[]>(environment.cacheTtlMs, () =>
    of([...this.reservations]).pipe(delay(environment.simulatedLatencyMs)),
  );

  findAll(): Observable<Reservation[]> {
    return this.cache.get();
  }

  create(input: NewReservationInput): Observable<Reservation> {
    const reservation: Reservation = {
      ...input,
      id: generateId(),
      status: ReservationStatus.Confirmed,
      createdAt: new Date().toISOString(),
    };
    this.reservations = [...this.reservations, reservation];
    this.persist();
    return of(reservation).pipe(delay(environment.simulatedLatencyMs));
  }

  updateStatus(id: string, status: ReservationStatus): Observable<Reservation> {
    const index = this.reservations.findIndex((r) => r.id === id);
    if (index === -1) {
      return throwError(() => new Error(`Reservation ${id} not found.`));
    }
    const updated: Reservation = { ...this.reservations[index], status };
    this.reservations = [
      ...this.reservations.slice(0, index),
      updated,
      ...this.reservations.slice(index + 1),
    ];
    this.persist();
    return of(updated).pipe(delay(environment.simulatedLatencyMs));
  }

  private persist(): void {
    this.cache.invalidate();
    this.storage.set(STORAGE_KEY, this.reservations);
  }
}
