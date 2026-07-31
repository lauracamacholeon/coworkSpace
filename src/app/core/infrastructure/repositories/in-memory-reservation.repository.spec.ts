import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ReservationPurpose } from '@core/domain/enums/reservation-purpose.enum';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { MOCK_RESERVATIONS } from '@core/mock-data/reservations.mock';
import { InMemoryReservationRepository } from './in-memory-reservation.repository';

const STORAGE_KEY = 'coworkspace:reservations';

/** The repository uses inject() internally, so it must be constructed within an injection context. */
function createRepository(): InMemoryReservationRepository {
  return TestBed.runInInjectionContext(() => new InMemoryReservationRepository());
}

describe('InMemoryReservationRepository (sessionStorage persistence)', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('seeds from MOCK_RESERVATIONS when sessionStorage is empty', async () => {
    const repo = createRepository();
    const reservations = await firstValueFrom(repo.findAll());
    expect(reservations).toHaveLength(MOCK_RESERVATIONS.length);
  });

  it('persists a newly created reservation to sessionStorage', async () => {
    const repo = createRepository();
    await firstValueFrom(
      repo.create({
        spaceId: '1',
        date: '2026-08-01',
        startTime: '09:00',
        endTime: '10:00',
        requesterName: 'Test User',
        purpose: ReservationPurpose.Meeting,
        attendeesCount: 2,
      }),
    );

    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();
    const persisted = JSON.parse(raw!);
    expect(persisted).toHaveLength(MOCK_RESERVATIONS.length + 1);
  });

  it('rehydrates a fresh repository instance from sessionStorage (simulates page refresh)', async () => {
    const firstInstance = createRepository();
    await firstValueFrom(
      firstInstance.create({
        spaceId: '1',
        date: '2026-08-02',
        startTime: '09:00',
        endTime: '10:00',
        requesterName: 'Survives Refresh',
        purpose: ReservationPurpose.Meeting,
        attendeesCount: 1,
      }),
    );

    // A page refresh constructs a brand-new repository instance; it should
    // pick up what was persisted by the previous instance.
    const secondInstance = createRepository();
    const reservations = await firstValueFrom(secondInstance.findAll());

    expect(reservations.some((r) => r.requesterName === 'Survives Refresh')).toBe(true);
  });

  it('persists a status update (cancellation)', async () => {
    const repo = createRepository();
    const existingId = MOCK_RESERVATIONS[0].id;

    await firstValueFrom(repo.updateStatus(existingId, ReservationStatus.Cancelled));

    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const persisted = JSON.parse(raw!) as { id: string; status: string }[];
    const updated = persisted.find((r) => r.id === existingId);
    expect(updated?.status).toBe(ReservationStatus.Cancelled);
  });
});
