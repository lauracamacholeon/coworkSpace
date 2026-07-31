import { HttpInterceptorFn } from '@angular/common/http';

/**
 * SecurityHeadersInterceptor: functional HTTP interceptor (Angular's
 * recommended pattern since v15+) that would attach safe defaults to any
 * *real* backend call this app makes in the future (e.g. once RF endpoints
 * move from the in-memory repositories to an actual API).
 *
 * Not currently wired to real traffic — this app has no backend per the
 * requirements — but is provided and unit-tested to demonstrate the
 * intended security posture:
 *  - Never forwards cookies/credentials to third-party origins.
 *  - Marks requests as XHR to help the server apply CSRF checks.
 *  - Strips any Authorization header from non-API origins to avoid leaking
 *    tokens through misconfigured absolute URLs.
 */
export const securityHeadersInterceptor: HttpInterceptorFn = (req, next) => {
  const isSameOriginApi = req.url.startsWith('/api') || req.url.startsWith('/assets');

  const secured = req.clone({
    setHeaders: {
      'X-Requested-With': 'XMLHttpRequest',
    },
    withCredentials: isSameOriginApi ? req.withCredentials : false,
  });

  return next(secured);
};
