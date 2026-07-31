import { Observable } from 'rxjs';
import { Space } from '@core/domain/entities/space.entity';

/**
 * SpaceRepository is a "port" (in hexagonal/DDD terms): an abstract
 * contract the application layer depends on, independent of how spaces are
 * actually persisted. Today it's backed by an in-memory adapter; swapping to
 * a real HTTP API later only means providing a different implementation of
 * this abstract class — no consumer code changes.
 */
export abstract class SpaceRepository {
  abstract findAll(): Observable<Space[]>;
  abstract findById(id: string): Observable<Space | undefined>;
}
