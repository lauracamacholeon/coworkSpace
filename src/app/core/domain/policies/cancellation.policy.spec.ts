import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { CancellationPolicy } from './cancellation.policy';

describe('CancellationPolicy (RN-04)', () => {
  it('cancels without penalty when more than 24h in advance', () => {
    const now = new Date('2026-06-14T09:00:00');
    const status = CancellationPolicy.resolveStatus('2026-06-15', '10:00', now); // 25h ahead
    expect(status).toBe(ReservationStatus.Cancelled);
  });

  it('cancels with penalty when less than 24h in advance', () => {
    const now = new Date('2026-06-15T09:00:00');
    const status = CancellationPolicy.resolveStatus('2026-06-15', '10:00', now); // 1h ahead
    expect(status).toBe(ReservationStatus.CancelledWithPenalty);
  });

  it('treats exactly 24h as no penalty (boundary inclusive)', () => {
    const now = new Date('2026-06-14T10:00:00');
    const status = CancellationPolicy.resolveStatus('2026-06-15', '10:00', now); // exactly 24h
    expect(status).toBe(ReservationStatus.Cancelled);
  });
});
