import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { Space } from '@core/domain/entities/space.entity';
import { MOCK_SPACES } from '@core/mock-data/spaces.mock';
import { environment } from '@env/environment';
import { ReadThroughCache } from '../cache/read-through-cache';
import { SpaceRepository } from './space.repository';

@Injectable()
export class InMemorySpaceRepository extends SpaceRepository {
  private readonly spaces: Space[] = [...MOCK_SPACES];

  private readonly cache = new ReadThroughCache<Space[]>(environment.cacheTtlMs, () =>
    of([...this.spaces]).pipe(delay(environment.simulatedLatencyMs)),
  );

  findAll(): Observable<Space[]> {
    return this.cache.get();
  }

  findById(id: string): Observable<Space | undefined> {
    return this.findAll().pipe(map((spaces) => spaces.find((s) => s.id === id)));
  }
}
