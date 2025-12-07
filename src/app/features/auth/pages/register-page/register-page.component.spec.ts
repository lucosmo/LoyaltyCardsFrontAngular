import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { AuthApiService } from '../../services/auth-api.service';
import { RegisterPageComponent } from './register-page.component';

describe('RegisterPageComponent', () => {
  let fixture: ComponentFixture<RegisterPageComponent>;
  let component: RegisterPageComponent;
  let authApiService: Pick<AuthApiService, 'register'>;
  let registerSpy: (request: {
    userName: string;
    email: string;
    password: string;
  }) => Observable<{ id: number; userName: string; email: string }>;
  let router: Router;

  beforeEach(async () => {
    const registerMock = vi.fn<
      (request: {
        userName: string;
        email: string;
        password: string;
      }) => Observable<{ id: number; userName: string; email: string }>
    >();
    registerSpy = registerMock;
    authApiService = {
      register: registerMock
    };

    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthApiService, useValue: authApiService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('does not submit when the form is invalid', () => {
    component.submit();

    expect(authApiService.register).not.toHaveBeenCalled();
    expect(component['registerForm'].controls.userName.touched).toBe(true);
  });

  it('navigates to login after successful registration', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.mocked(registerSpy).mockReturnValue(
      of({
        id: 5,
        userName: 'johnsmith',
        email: 'user@example.com'
      })
    );

    component['registerForm'].setValue({
      userName: 'johnsmith',
      email: 'user@example.com',
      password: 'Password123!'
    });

    component.submit();

    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('maps validation errors back to the form', () => {
    vi.mocked(registerSpy).mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: {
              title: 'Validation failed',
              detail: 'Please correct the highlighted fields.',
              errors: {
                userName: ['That username is already taken.']
              }
            }
          })
      )
    );

    component['registerForm'].setValue({
      userName: 'johnsmith',
      email: 'user@example.com',
      password: 'Password123!'
    });

    component.submit();

    expect(component['registerForm'].controls.userName.getError('server')).toContain('taken');
    expect(component['submitError']()).toBe('Please correct the highlighted fields.');
  });
});
