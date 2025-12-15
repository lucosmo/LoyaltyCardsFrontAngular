import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { UserDto } from '../../../../shared/models/user.dto';
import { AdminUserApiService } from '../../services/admin-user-api.service';
import { AdminCreateUserPageComponent } from './admin-create-user-page.component';

describe('AdminCreateUserPageComponent', () => {
  let fixture: ComponentFixture<AdminCreateUserPageComponent>;
  let component: AdminCreateUserPageComponent;
  let adminUserApiService: Pick<AdminUserApiService, 'createUser'>;
  let createUserSpy: (request: {
    userName: string;
    email: string;
    password: string;
  }) => Observable<UserDto>;
  let router: Router;

  beforeEach(async () => {
    const createUserMock = vi.fn<
      (request: { userName: string; email: string; password: string }) => Observable<UserDto>
    >();
    createUserSpy = createUserMock;
    adminUserApiService = {
      createUser: createUserMock
    };

    await TestBed.configureTestingModule({
      imports: [AdminCreateUserPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminUserApiService, useValue: adminUserApiService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminCreateUserPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('does not submit when the form is invalid', () => {
    component.submit();

    expect(createUserSpy).not.toHaveBeenCalled();
    expect(component['createUserForm'].controls.userName.touched).toBe(true);
    expect(component['createUserForm'].controls.email.touched).toBe(true);
    expect(component['createUserForm'].controls.password.touched).toBe(true);
  });

  it('submits valid data and redirects to the admin users list', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.mocked(createUserSpy).mockReturnValue(
      of({
        id: 6,
        userName: 'newadminuser',
        email: 'newadminuser@example.com'
      })
    );

    component['createUserForm'].setValue({
      userName: 'newadminuser',
      email: 'newadminuser@example.com',
      password: 'Password123!'
    });

    component.submit();

    expect(createUserSpy).toHaveBeenCalledWith({
      userName: 'newadminuser',
      email: 'newadminuser@example.com',
      password: 'Password123!'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/admin/users']);
  });

  it('shows validation or problem details on failure', () => {
    vi.mocked(createUserSpy).mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: {
              title: 'Validation failed',
              detail: 'Please correct the highlighted fields.',
              errors: {
                email: ['That email is already in use.']
              }
            }
          })
      )
    );

    component['createUserForm'].setValue({
      userName: 'newadminuser',
      email: 'newadminuser@example.com',
      password: 'Password123!'
    });

    component.submit();

    expect(component['createUserForm'].controls.email.getError('server')).toContain('already');
    expect(component['submitError']()).toBe('Please correct the highlighted fields.');
  });
});
