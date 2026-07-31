import { of } from 'rxjs';
import { ReadThroughCache } from './read-through-cache';

describe('ReadThroughCache', () => {
  it('calls the source only once for concurrent/immediate subsequent reads within the TTL', () => {
    let calls = 0;
    const cache = new ReadThroughCache(10_000, () => {
      calls++;
      return of(calls);
    });

    cache.get().subscribe();
    cache.get().subscribe();
    cache.get().subscribe();

    expect(calls).toBe(1);
  });

  it('replays the same cached value to every subscriber', () => {
    const cache = new ReadThroughCache(10_000, () => of('cached-value'));

    let first: string | undefined;
    let second: string | undefined;
    cache.get().subscribe((v) => (first = v));
    cache.get().subscribe((v) => (second = v));

    expect(first).toBe('cached-value');
    expect(second).toBe('cached-value');
  });

  it('re-invokes the source after invalidate()', () => {
    let calls = 0;
    const cache = new ReadThroughCache(10_000, () => {
      calls++;
      return of(calls);
    });

    cache.get().subscribe();
    cache.invalidate();
    cache.get().subscribe();

    expect(calls).toBe(2);
  });

  it('re-invokes the source once the TTL has elapsed', () => {
    let calls = 0;
    const cache = new ReadThroughCache(-1, () => {
      // Negative TTL means "already expired" on the very next read.
      calls++;
      return of(calls);
    });

    cache.get().subscribe();
    cache.get().subscribe();

    expect(calls).toBe(2);
  });
});
