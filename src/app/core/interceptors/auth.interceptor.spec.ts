import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TokenStorageService } from '../auth/token-storage.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;
  let tokenStorageService: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });

    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
    tokenStorageService = TestBed.inject(TokenStorageService);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.clear();
  });

  it('adds the bearer token when one exists', () => {
    tokenStorageService.setToken('jwt-token');

    httpClient.get('/secure').subscribe();

    const request = httpTestingController.expectOne('/secure');
    expect(request.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    request.flush({});
  });

  it('leaves the request unchanged when no token exists', () => {
    httpClient.get('/public').subscribe();

    const request = httpTestingController.expectOne('/public');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
  });
});
