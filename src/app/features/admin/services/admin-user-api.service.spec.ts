import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { AdminUserApiService } from './admin-user-api.service';

describe('AdminUserApiService', () => {
  let service: AdminUserApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:5185' }
      ]
    });

    service = TestBed.inject(AdminUserApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('gets the full admin users list', () => {
    let responseLength = 0;

    service.getUsers().subscribe((value) => {
      responseLength = value.length;
    });

    const request = httpTestingController.expectOne('http://localhost:5185/api/users');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: 1,
        userName: 'admin',
        email: 'admin@example.com'
      },
      {
        id: 2,
        userName: 'user',
        email: 'user@example.com'
      }
    ]);

    expect(responseLength).toBe(2);
  });

  it('creates a user from the admin area', () => {
    let responseId = 0;

    service
      .createUser({
        userName: 'newuser',
        email: 'newuser@example.com',
        password: 'Password123!'
      })
      .subscribe((value) => {
        responseId = value.id;
      });

    const request = httpTestingController.expectOne('http://localhost:5185/api/users');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      userName: 'newuser',
      email: 'newuser@example.com',
      password: 'Password123!'
    });
    request.flush({
      id: 7,
      userName: 'newuser',
      email: 'newuser@example.com'
    });

    expect(responseId).toBe(7);
  });
});
