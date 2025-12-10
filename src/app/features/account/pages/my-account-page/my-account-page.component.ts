import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { UserDto } from '../../../../shared/models/user.dto';
import { getProblemDetailsMessage } from '../../../../shared/utils/problem-details.util';
import { UserApiService } from '../../services/user-api.service';

@Component({
  selector: 'app-my-account-page',
  templateUrl: './my-account-page.component.html',
  styleUrl: './my-account-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyAccountPageComponent {
  private readonly userApiService = inject(UserApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly account = signal<UserDto | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.loadAccount();
  }

  protected retry(): void {
    this.loadAccount();
  }

  private loadAccount(): void {
    this.loading.set(true);
    this.error.set(null);
    this.account.set(null);

    this.userApiService
      .getMyAccount()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (account) => {
          this.account.set(account);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(
            getProblemDetailsMessage(error) ?? 'Unable to load your account right now.'
          );
          this.loading.set(false);
        }
      });
  }
}
