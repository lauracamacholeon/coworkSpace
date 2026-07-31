import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, BaseRouteReuseStrategy } from '@angular/router';

/**
 * CwRouteReuseStrategy: opts specific routes into Angular's route-reuse
 * mechanism (routes marked with `data: { reuse: true }` in app.routes.ts).
 * Combined with the repository-level ReadThroughCache, this means
 * navigating away from and back to e.g. the space list neither re-runs its
 * `ngOnInit` data-loading dispatch nor re-renders the component tree from
 * scratch — a common "instant back navigation" optimization in
 * production-grade Angular apps.
 */
@Injectable()
export class CwRouteReuseStrategy extends BaseRouteReuseStrategy {
  override shouldReuseRoute(future: ActivatedRouteSnapshot, curr: ActivatedRouteSnapshot): boolean {
    if (future.routeConfig !== curr.routeConfig) {
      return false;
    }
    return super.shouldReuseRoute(future, curr);
  }

  override shouldDetach(route: ActivatedRouteSnapshot): boolean {
    return Boolean(route.data?.['reuse']);
  }

  override shouldAttach(route: ActivatedRouteSnapshot): boolean {
    return Boolean(route.data?.['reuse']) && this.retrieve(route) !== null;
  }
}
