import { TestBed } from '@angular/core/testing';
import { UrlTree, provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, isObservable } from 'rxjs';
import { Space } from '@core/domain/entities/space.entity';
import { SpaceStatus } from '@core/domain/enums/space-status.enum';
import { SpaceType } from '@core/domain/enums/space-type.enum';
import { spaceExistsGuard } from './space-exists.guard';
import { selectAllSpaces, selectSpacesLoading } from './spaces.selectors';

const space: Space = {
  id: 'space-1',
  name: 'Sala Aurora',
  type: SpaceType.MeetingRoom,
  capacity: 6,
  pricePerHour: 25,
  features: [],
  status: SpaceStatus.Available,
};

async function runGuard(spaceId: string) {
  const route = { paramMap: new Map([['spaceId', spaceId]]) } as unknown as Parameters<typeof spaceExistsGuard>[0];
  const result = TestBed.runInInjectionContext(() => spaceExistsGuard(route, {} as never));
  return isObservable(result) ? firstValueFrom(result) : result;
}

describe('spaceExistsGuard', () => {
  let store: MockStore;

  function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideMockStore()],
    });
    store = TestBed.inject(MockStore);
  }

  it('allows navigation when the space exists', async () => {
    setup();
    store.overrideSelector(selectSpacesLoading, false);
    store.overrideSelector(selectAllSpaces, [space]);

    const result = await runGuard('space-1');
    expect(result).toBe(true);
  });

  it('redirects to /espacios when the space does not exist', async () => {
    setup();
    store.overrideSelector(selectSpacesLoading, false);
    store.overrideSelector(selectAllSpaces, [space]);

    const result = await runGuard('unknown-id');
    expect(result).toBeInstanceOf(UrlTree);
  });
});
