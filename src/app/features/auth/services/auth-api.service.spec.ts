import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { AuthApiService } from './auth-api.service';

describe('AuthApiService', () => {
  let service: AuthApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:5185' }
      ]
    });

    service = TestBed.inject(AuthApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('posts login credentials and returns the raw token string', () => {
    let response = '';

    service.login({ email: 'user@example.com', password: 'Password123!' }).subscribe((value) => {
      response = value;
    });

    const request = httpTestingController.expectOne('http://localhost:5185/api/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.responseType).toBe('text');
    expect(request.request.body).toEqual({
      email: 'user@example.com',
      password: 'Password123!'
    });
    request.flush('jwt-token');

    expect(response).toBe('jwt-token');
  });

  it('posts registration data and returns the raw user dto', () => {
    let responseId = 0;

    service
      .register({
        userName: 'johnsmith',
        email: 'user@example.com',
        password: 'Password123!'
      })
      .subscribe((value) => {
        responseId = value.id;
      });

    const request = httpTestingController.expectOne('http://localhost:5185/api/auth/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.userName).toBe('johnsmith');
    request.flush({
      id: 11,
      userName: 'johnsmith',
      email: 'user@example.com'
    });

    expect(responseId).toBe(11);
  });

  it('posts logout and expects no content', () => {
    let completed = false;

    service.logout().subscribe({
      complete: () => {
        completed = true;
      }
    });

    const request = httpTestingController.expectOne('http://localhost:5185/api/auth/logout');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeNull();
    request.flush(null, { status: 204, statusText: 'No Content' });

    expect(completed).toBe(true);
  });
});
