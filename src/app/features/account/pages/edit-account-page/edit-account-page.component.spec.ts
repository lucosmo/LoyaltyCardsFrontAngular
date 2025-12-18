import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { AuthStateService } from '../../../../core/auth/auth-state.service';
import { UserApiService } from '../../services/user-api.service';
import { EditAccountPageComponent } from './edit-account-page.component';

describe('EditAccountPageComponent', () => {
  let fixture: ComponentFixture<EditAccountPageComponent>;
  let component: EditAccountPageComponent;
  let userApiService: Pick<UserApiService, 'updateMyAccount'>;
  let updateMyAccountSpy: (userId: string, request: {
    email: string;
    currentPassword: string;
    newPassword: string;
  }) => Observable<boolean>;
  let router: Router;

  beforeEach(async () => {
    const updateMyAccountMock = vi.fn<
      (userId: string, request: { email: string; currentPassword: string; newPassword: string }) => Observable<boolean>
    >();
    updateMyAccountSpy = updateMyAccountMock;
    userApiService = {
      updateMyAccount: updateMyAccountMock
    };

    await TestBed.configureTestingModule({
      imports: [EditAccountPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthStateService,
          useValue: {
            userId: computed(() => '7'),
            email: computed(() => 'user@example.com')
          }
        },
        { provide: UserApiService, useValue: userApiService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EditAccountPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('does not submit when the form is invalid', () => {
    component.submit();

    expect(updateMyAccountSpy).not.toHaveBeenCalled();
    expect(component['editAccountForm'].controls.email.touched).toBe(true);
    expect(component['editAccountForm'].controls.currentPassword.touched).toBe(true);
    expect(component['editAccountForm'].controls.newPassword.touched).toBe(true);
  });

  it('submits valid account data and redirects to my account', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.mocked(updateMyAccountSpy).mockReturnValue(of(true));

    component['editAccountForm'].setValue({
      email: 'updated@example.com',
      currentPassword: 'OldPassword123!',
      newPassword: 'NewPassword123!'
    });

    component.submit();

    expect(updateMyAccountSpy).toHaveBeenCalledWith('7', {
      email: 'updated@example.com',
      currentPassword: 'OldPassword123!',
      newPassword: 'NewPassword123!'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/my-account'], {
      state: {
        accountUpdated: true
      }
    });
  });

  it('shows validation or problem details on failure', () => {
    vi.mocked(updateMyAccountSpy).mockReturnValue(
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

    component['editAccountForm'].setValue({
      email: 'updated@example.com',
      currentPassword: 'OldPassword123!',
      newPassword: 'NewPassword123!'
    });

    component.submit();

    expect(component['editAccountForm'].controls.email.getError('server')).toContain('already');
    expect(component['submitError']()).toBe('Please correct the highlighted fields.');
  });
});
