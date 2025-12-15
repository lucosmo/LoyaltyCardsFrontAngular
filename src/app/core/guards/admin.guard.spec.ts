import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';
import { adminGuard } from './admin.guard';

function createToken(payload: Record<string, unknown>): string {
  const encodedPayload = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  return `header.${encodedPayload}.signature`;
}

describe('adminGuard', () => {
  let authStateService: AuthStateService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])]
    });

    authStateService = TestBed.inject(AuthStateService);
    router = TestBed.inject(Router);
  });

  it('allows admin users', () => {
    authStateService.setToken(createToken({ sub: '1', role: 'Admin' }));

    const result = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));

    expect(result).toBe(true);
  });

  it('redirects non-admin users to the forbidden page', () => {
    authStateService.setToken(createToken({ sub: '1', role: 'User' }));

    const result = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never)) as UrlTree;

    expect(router.serializeUrl(result)).toBe('/forbidden');
  });

  it('redirects unauthenticated users to login', () => {
    const result = TestBed.runInInjectionContext(() =>
      adminGuard({} as never, { url: '/admin/users' } as never)
    ) as UrlTree;

    expect(router.serializeUrl(result)).toBe('/login?returnUrl=%2Fadmin%2Fusers');
  });
});
