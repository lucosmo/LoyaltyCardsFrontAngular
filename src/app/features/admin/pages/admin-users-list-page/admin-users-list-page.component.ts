import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { getProblemDetailsMessage } from '../../../../shared/utils/problem-details.util';
import { UserDto } from '../../../../shared/models/user.dto';
import { AdminUserApiService } from '../../services/admin-user-api.service';

@Component({
  selector: 'app-admin-users-list-page',
  imports: [RouterLink],
  templateUrl: './admin-users-list-page.component.html',
  styleUrl: './admin-users-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUsersListPageComponent {
  private readonly adminUserApiService = inject(AdminUserApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly users = signal<UserDto[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.loadUsers();
  }

  protected retry(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.error.set(null);

    this.adminUserApiService
      .getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (users) => {
          this.users.set(users);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(getProblemDetailsMessage(error) ?? 'Unable to load users right now.');
          this.loading.set(false);
        }
      });
  }
}
