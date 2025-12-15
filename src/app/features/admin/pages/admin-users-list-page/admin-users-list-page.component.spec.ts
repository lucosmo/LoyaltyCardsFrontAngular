import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { UserDto } from '../../../../shared/models/user.dto';
import { AdminUserApiService } from '../../services/admin-user-api.service';
import { AdminUsersListPageComponent } from './admin-users-list-page.component';

describe('AdminUsersListPageComponent', () => {
  let fixture: ComponentFixture<AdminUsersListPageComponent>;
  let component: AdminUsersListPageComponent;
  let adminUserApiService: Pick<AdminUserApiService, 'getUsers'>;
  let getUsersSpy: () => Observable<UserDto[]>;

  beforeEach(async () => {
    const getUsersMock = vi.fn<() => Observable<UserDto[]>>();
    getUsersSpy = getUsersMock;
    adminUserApiService = {
      getUsers: getUsersMock
    };

    await TestBed.configureTestingModule({
      imports: [AdminUsersListPageComponent],
      providers: [
        provideRouter([]),
        { provide: AdminUserApiService, useValue: adminUserApiService }
      ]
    }).compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(AdminUsersListPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('shows the loaded users list', () => {
    vi.mocked(getUsersSpy).mockReturnValue(
      of([
        {
          id: 1,
          userName: 'admin',
          email: 'admin@example.com'
        }
      ])
    );

    createComponent();

    expect(fixture.nativeElement.textContent).toContain('admin@example.com');
    expect(component['users']().length).toBe(1);
  });

  it('shows the empty state when no users are returned', () => {
    vi.mocked(getUsersSpy).mockReturnValue(of([]));

    createComponent();

    expect(fixture.nativeElement.textContent).toContain('No users were returned');
  });

  it('shows the error state when loading fails', () => {
    vi.mocked(getUsersSpy).mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 500,
            error: {
              title: 'Server Error',
              detail: 'Admin users are unavailable.'
            }
          })
      )
    );

    createComponent();

    expect(fixture.nativeElement.textContent).toContain('Admin users are unavailable.');
  });
});
