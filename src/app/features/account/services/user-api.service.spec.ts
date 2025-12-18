import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { UserApiService } from './user-api.service';

describe('UserApiService', () => {
  let service: UserApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:5185' }
      ]
    });

    service = TestBed.inject(UserApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('gets the current authenticated user account', () => {
    let responseEmail = '';

    service.getMyAccount().subscribe((value) => {
      responseEmail = value?.email ?? '';
    });

    const request = httpTestingController.expectOne('http://localhost:5185/api/users/myaccount');
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 7,
      userName: 'real-kos',
      email: 'lkosmaczewski@gmail.com'
    });

    expect(responseEmail).toBe('lkosmaczewski@gmail.com');
  });

  it('supports an empty account response when the backend returns null', () => {
    let response: unknown = 'uninitialized';

    service.getMyAccount().subscribe((value) => {
      response = value;
    });

    const request = httpTestingController.expectOne('http://localhost:5185/api/users/myaccount');
    request.flush(null);

    expect(response).toBeNull();
  });

  it('updates the current authenticated user account', () => {
    let response = false;

    service
      .updateMyAccount('7', {
        email: 'updated@example.com',
        currentPassword: 'OldPassword123!',
        newPassword: 'NewPassword123!'
      })
      .subscribe((value) => {
        response = value;
      });

    const request = httpTestingController.expectOne('http://localhost:5185/api/users/7');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({
      email: 'updated@example.com',
      currentPassword: 'OldPassword123!',
      newPassword: 'NewPassword123!'
    });
    request.flush(true);

    expect(response).toBe(true);
  });
});
