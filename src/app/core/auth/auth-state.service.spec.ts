import { TestBed } from '@angular/core/testing';

import { AuthStateService } from './auth-state.service';
import { TokenStorageService } from './token-storage.service';

function createToken(payload: Record<string, unknown>): string {
  const encodedPayload = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  return `header.${encodedPayload}.signature`;
}

describe('AuthStateService', () => {
  let service: AuthStateService;
  let tokenStorageService: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    tokenStorageService = TestBed.inject(TokenStorageService);
  });

  it('hydrates state from an existing token', () => {
    const token = createToken({
      sub: '99',
      email: 'saved@example.com',
      role: 'User'
    });

    tokenStorageService.setToken(token);
    service = TestBed.inject(AuthStateService);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.userId()).toBe('99');
    expect(service.email()).toBe('saved@example.com');
    expect(service.role()).toBe('User');
  });

  it('updates claims when a token is set', () => {
    service = TestBed.inject(AuthStateService);
    const token = createToken({
      nameid: '7',
      email: 'fresh@example.com',
      role: 'Admin'
    });

    service.setToken(token);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.userId()).toBe('7');
  });

  it('clears state and storage', () => {
    service = TestBed.inject(AuthStateService);
    service.setToken(createToken({ sub: '7' }));

    service.clear();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.userId()).toBeNull();
    expect(tokenStorageService.getToken()).toBeNull();
  });
});
