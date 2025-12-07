import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { AuthStateService } from '../../../../core/auth/auth-state.service';
import { AuthApiService } from '../../services/auth-api.service';
import { LoginPageComponent } from './login-page.component';

describe('LoginPageComponent', () => {
  let fixture: ComponentFixture<LoginPageComponent>;
  let component: LoginPageComponent;
  let authApiService: Pick<AuthApiService, 'login'>;
  let loginSpy: (request: { email: string; password: string }) => Observable<string>;
  let authStateService: AuthStateService;
  let router: Router;

  beforeEach(async () => {
    const loginMock = vi.fn<(request: { email: string; password: string }) => Observable<string>>();
    loginSpy = loginMock;
    authApiService = {
      login: loginMock
    };

    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        provideRouter([]),
        { provide: AuthApiService, useValue: authApiService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({ returnUrl: '/dashboard' })
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPageComponent);
    component = fixture.componentInstance;
    authStateService = TestBed.inject(AuthStateService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('does not submit when the form is invalid', () => {
    component.submit();

    expect(authApiService.login).not.toHaveBeenCalled();
    expect(component['loginForm'].controls.email.touched).toBe(true);
  });

  it('saves the token and navigates on success', () => {
    const navigateByUrlSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    vi.mocked(loginSpy).mockReturnValue(of('header.eyJzdWIiOiIxIn0.signature'));

    component['loginForm'].setValue({
      email: 'user@example.com',
      password: 'Password123!'
    });

    component.submit();

    expect(authStateService.isAuthenticated()).toBe(true);
    expect(navigateByUrlSpy).toHaveBeenCalledWith('/dashboard');
  });

  it('shows the backend error message on failure', () => {
    vi.mocked(loginSpy).mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 401,
            error: {
              title: 'Unauthorized',
              detail: 'Invalid credentials.'
            }
          })
      )
    );

    component['loginForm'].setValue({
      email: 'user@example.com',
      password: 'Password123!'
    });

    component.submit();

    expect(component['submitError']()).toBe('Invalid credentials.');
  });
});
