import { TestBed } from '@angular/core/testing';

import { TokenStorageService } from './token-storage.service';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenStorageService);
  });

  it('stores and returns the token', () => {
    service.setToken('token-123');

    expect(service.getToken()).toBe('token-123');
  });

  it('clears the token', () => {
    service.setToken('token-123');

    service.clearToken();

    expect(service.getToken()).toBeNull();
  });
});
