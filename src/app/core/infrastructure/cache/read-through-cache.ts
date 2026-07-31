import { Observable, shareReplay } from 'rxjs';

/**
 * ReadThroughCache: a small, framework-agnostic read-through cache with a
 * time-to-live. The first `get()` call subscribes to `source()` (e.g. a
 * simulated/real HTTP call) and multiplexes the result to every subscriber
 * via `shareReplay`, so N components requesting the same data within the
 * TTL window trigger exactly one "network" round trip instead of N.
 *
 * `refCount: false` deliberately keeps the last value cached even after all
 * subscribers unsubscribe (e.g. navigating away and back), which is the
 * whole point of a cache — a `refCount: true` shareReplay would tear down
 * and refetch on every fresh subscription.
 */
export class ReadThroughCache<T> {
  private cache$: Observable<T> | null = null;
  private expiresAt = 0;

  constructor(
    private readonly ttlMs: number,
    private readonly source: () => Observable<T>,
  ) {}

  get(): Observable<T> {
    const now = Date.now();
    if (!this.cache$ || now >= this.expiresAt) {
      this.expiresAt = now + this.ttlMs;
      this.cache$ = this.source().pipe(shareReplay({ bufferSize: 1, refCount: false }));
    }
    return this.cache$;
  }

  /** Forces the next `get()` to re-fetch from source (e.g. after a mutation). */
  invalidate(): void {
    this.cache$ = null;
    this.expiresAt = 0;
  }
}
