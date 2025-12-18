import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { UserDto } from '../../../../shared/models/user.dto';
import { UserApiService } from '../../services/user-api.service';
import { MyAccountPageComponent } from './my-account-page.component';

describe('MyAccountPageComponent', () => {
  let fixture: ComponentFixture<MyAccountPageComponent>;
  let component: MyAccountPageComponent;
  let userApiService: Pick<UserApiService, 'getMyAccount'>;
  let getMyAccountSpy: () => Observable<UserDto | null>;

  beforeEach(async () => {
    const getMyAccountMock = vi.fn<() => Observable<UserDto | null>>();
    getMyAccountSpy = getMyAccountMock;
    userApiService = {
      getMyAccount: getMyAccountMock
    };
  });

  async function createComponent(accountUpdated = false): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [MyAccountPageComponent],
      providers: [
        provideRouter([]),
        { provide: UserApiService, useValue: userApiService }
      ]
    }).compileComponents();

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'getCurrentNavigation').mockReturnValue(
      accountUpdated
        ? ({
            extras: {
              state: {
                accountUpdated: true
              }
            }
          } as never)
        : null
    );

    fixture = TestBed.createComponent(MyAccountPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('shows the loaded account details', async () => {
    vi.mocked(getMyAccountSpy).mockReturnValue(
      of({
        id: 12,
        userName: 'johnsmith',
        email: 'user@example.com'
      })
    );

    await createComponent();

    expect(fixture.nativeElement.textContent).toContain('johnsmith');
    expect(component['account']()?.email).toBe('user@example.com');
    expect(component['loading']()).toBe(false);
  });

  it('shows the empty state when the backend returns null', async () => {
    vi.mocked(getMyAccountSpy).mockReturnValue(of(null));

    await createComponent();

    expect(fixture.nativeElement.textContent).toContain('not available yet');
    expect(component['account']()).toBeNull();
  });

  it('shows an error state when loading fails', async () => {
    vi.mocked(getMyAccountSpy).mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 500,
            error: {
              title: 'Server Error',
              detail: 'Temporary backend issue.'
            }
          })
      )
    );

    await createComponent();

    expect(fixture.nativeElement.textContent).toContain('Temporary backend issue.');
    expect(component['error']()).toBe('Temporary backend issue.');
  });

  it('shows a success message after a completed account update redirect', async () => {
    vi.mocked(getMyAccountSpy).mockReturnValue(
      of({
        id: 12,
        userName: 'johnsmith',
        email: 'user@example.com'
      })
    );

    await createComponent(true);

    expect(fixture.nativeElement.textContent).toContain('updated successfully');
  });
});
